"""
engine/compliance_engine.py

Deterministic Compliance Engine.
Evaluates tender requirements against extracted evidence and verification results.
No LLM is used here — all logic is pure Python rule evaluation.
"""

from __future__ import annotations

import re
from datetime import date, datetime
from typing import Any, Dict, List, Optional

from models.schemas import (
    ComplianceResult,
    ComplianceStatus,
    Evidence,
    Requirement,
    RawAPIResponse,
    APIResponseStatus,
    VerificationDiscrepancy,
)

DOCUMENT_FRESHNESS_RULES = {
    "GST":   365,   # days — must be current year
    "ITR":   548,   # 18 months for financial years
    "ISO":   1095,  # 3 years (ISO certification cycle)
    "EPFO":  90,    # quarterly compliance
}

def get_reference_date(check_type: str, submission_date: date) -> date:
    if check_type == "api_verification":
        return date.today()       # live status check
    else:
        return submission_date    # document age at time of submission


# ─────────────────────────────────────────────────────────
#  Helpers
# ─────────────────────────────────────────────────────────


def _parse_date(val: Any) -> Optional[date]:
    """Convert string or date to date object."""
    if isinstance(val, date):
        return val
    if isinstance(val, str):
        for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d"):
            try:
                return datetime.strptime(val, fmt).date()
            except ValueError:
                continue
    return None


def _extract_value(field: str, evidence_list: List[Evidence]) -> Any:
    """Helper to extract a single value from the evidence list."""
    for e in evidence_list:
        if e.extracted_field == field:
            return e.extracted_value
    return None


def _evidence_for(requirement_id: str, evidence_list: List[Evidence]) -> List[Evidence]:
    return [e for e in evidence_list if e.requirement_id == requirement_id]


def _verification_for(
    verification_type_keyword: str, verifications: List[RawAPIResponse]
) -> Optional[RawAPIResponse]:
    """Find verification by type keyword (e.g. 'gst_api', 'gst', 'udyam_api')."""
    kw = verification_type_keyword.lower()
    for suffix in ("_api", "_verification", "_check", "_gov"):
        kw = kw.replace(suffix, "")
    kw = kw.strip("_")
    kw_tokens = set(kw.split("_"))

    for v in verifications:
        v_target = f"{v.type} {v.api}".lower()
        if kw in v_target:
            return v
        if any(t in v_target for t in kw_tokens if len(t) > 2):
            return v
    return None


# ─────────────────────────────────────────────────────────
#  Category-specific evaluators
# ─────────────────────────────────────────────────────────


def _eval_financial(
    req: Requirement, evidence_list: List[Evidence]
) -> ComplianceResult:
    """
    Evaluates average turnover rule.
    Rule: average(field_a, field_b, field_c) >= threshold
    """
    evs = _evidence_for(req.requirement_id, evidence_list)
    evidence_ids = [e.evidence_id for e in evs]

    if not evs:
        return ComplianceResult(
            requirement_id=req.requirement_id,
            requirement_name=req.name,
            status=ComplianceStatus.INSUFFICIENT_EVIDENCE,
            evidence_ids=[],
            notes="No financial evidence found in bidder documents.",
        )

    # Collect numeric turnover values from evidence
    values: Dict[str, float] = {}
    for ev in evs:
        val = ev.extracted_value
        num = None
        if isinstance(val, (int, float)):
            num = float(val)
        elif isinstance(val, str):
            cleaned = re.sub(r"[^\d.]", "", val)
            if cleaned:
                try:
                    num = float(cleaned)
                except ValueError:
                    pass
        if num is not None and num > 0:
            values[ev.extracted_field] = num

    if not values:
        return ComplianceResult(
            requirement_id=req.requirement_id,
            requirement_name=req.name,
            status=ComplianceStatus.INSUFFICIENT_EVIDENCE,
            evidence_ids=evidence_ids,
            notes="Evidence found but could not extract numeric turnover values.",
        )

    avg = sum(values.values()) / len(values)
    threshold = req.conditions.threshold or 0.0
    passed = avg >= threshold

    ratio = avg / threshold if threshold > 0 else 1.0
    if passed:
        status = ComplianceStatus.PASS
    elif not getattr(req, "mandatory", True) and ratio >= 0.90:
        status = ComplianceStatus.PARTIAL
    else:
        status = ComplianceStatus.FAIL

    detail = {**values, "average": round(avg, 2), "threshold": threshold, "result": passed}

    return ComplianceResult(
        requirement_id=req.requirement_id,
        requirement_name=req.name,
        status=status,
        calculated_value=round(avg, 2),
        threshold=threshold,
        calculation_detail=detail,
        evidence_ids=evidence_ids,
        notes=(
            f"Average turnover Rs. {avg/1e7:.2f} Cr "
            f"{'>=' if passed else '<'} required Rs. {threshold/1e7:.2f} Cr."
        ),
    )


def _eval_experience(
    req: Requirement, evidence_list: List[Evidence]
) -> ComplianceResult:
    """
    Evaluates project experience requirement.
    Rule: count(projects where value >= min_value and type matches and within period) >= min_count
    """
    evs = _evidence_for(req.requirement_id, evidence_list)
    evidence_ids = [e.evidence_id for e in evs]

    if not evs:
        return ComplianceResult(
            requirement_id=req.requirement_id,
            requirement_name=req.name,
            status=ComplianceStatus.INSUFFICIENT_EVIDENCE,
            evidence_ids=[],
            notes="No project experience evidence found.",
        )

    conds = req.conditions
    min_value = conds.minimum_project_value or 0.0
    min_count = conds.minimum_projects or 1
    period_years = conds.period_years or 5
    required_type = (conds.project_type or "").lower()

    cutoff = date.today().replace(year=date.today().year - period_years)

    qualifying = []
    non_qualifying = []

    for ev in evs:
        val = ev.extracted_value
        if not isinstance(val, dict):
            continue

        project_value = float(val.get("project_value", 0))
        project_type = str(val.get("project_type", "")).lower()
        completion_date = _parse_date(val.get("completion_date"))

        qual_value = project_value >= min_value
        qual_type = (
            (required_type == "")
            or (required_type in project_type)
            or (project_type in required_type)
            or ("infrastructure" in project_type and "infrastructure" in required_type)
        )
        qual_period = (completion_date is None) or (completion_date >= cutoff)

        entry = {
            "project_name": val.get("project_name", "Unknown"),
            "project_value": project_value,
            "qualifies_value": qual_value,
            "qualifies_type": qual_type,
            "qualifies_period": qual_period,
        }

        if qual_value and qual_type and qual_period:
            qualifying.append(entry)
        else:
            reasons = []
            if not qual_value:
                reasons.append(f"value {project_value} < required {min_value}")
            if not qual_type:
                reasons.append(f"type '{project_type}' != required '{required_type}'")
            if not qual_period:
                reasons.append(f"completion date {completion_date} before cutoff {cutoff}")
            entry["fail_reason"] = "; ".join(reasons)
            non_qualifying.append(entry)

    count = len(qualifying)
    passed = count >= min_count
    # PARTIAL: some evidence found but not enough
    if not passed and count > 0:
        status = ComplianceStatus.PARTIAL
    elif not passed:
        status = ComplianceStatus.FAIL
    else:
        status = ComplianceStatus.PASS

    detail = {
        "qualifying_projects": qualifying,
        "non_qualifying_projects": non_qualifying,
        "qualifying_count": count,
        "required_count": min_count,
        "result": passed,
    }

    return ComplianceResult(
        requirement_id=req.requirement_id,
        requirement_name=req.name,
        status=status,
        calculated_value=count,
        threshold=min_count,
        calculation_detail=detail,
        evidence_ids=evidence_ids,
        notes=(
            f"{count} of {min_count} required qualifying projects found. "
            + (f"Non-qualifying: {len(non_qualifying)} project(s)." if non_qualifying else "")
        ),
    )


def _eval_legal(
    req: Requirement,
    evidence_list: List[Evidence],
    verifications: List[RawAPIResponse],
) -> ComplianceResult:
    """
    Evaluates legal/identity requirements (GST, Udyam, PAN, etc.)
    Uses deterministic verification result — no LLM.
    """
    # Find the applicable verification
    ver_keyword = req.conditions.verification or req.name.lower()
    ver = _verification_for(ver_keyword, verifications)

    if ver is None:
        # Check if requirement is self-declaration or statutory undertaking (e.g. Land Border Rule 144(xi), Make in India)
        req_id_lower = req.requirement_id.lower()
        if "border" in req_id_lower or "144" in req_id_lower or "land" in req_id_lower:
            border_dec = _extract_value("land_border_declaration", evidence_list)
            if border_dec is None:
                border_dec = _extract_value("land_border_clause_met", evidence_list)
            evs = _evidence_for(req.requirement_id, evidence_list)
            ev_ids = [e.evidence_id for e in evs]

            is_compliant = border_dec is True or str(border_dec).lower() in ("true", "yes", "compliant", "passed")
            if is_compliant:
                return ComplianceResult(
                    requirement_id=req.requirement_id,
                    requirement_name=req.name,
                    status=ComplianceStatus.PASS,
                    evidence_ids=ev_ids,
                    notes="Bidder submitted valid signed undertaking certifying compliance with GFR Rule 144(xi) Land Border regulations.",
                )
            else:
                return ComplianceResult(
                    requirement_id=req.requirement_id,
                    requirement_name=req.name,
                    status=ComplianceStatus.FAIL,
                    evidence_ids=ev_ids,
                    notes="Bidder failed to provide valid certification of compliance with GFR Rule 144(xi) Land Border restrictions.",
                )

        if "mii" in req_id_lower or "local_content" in req_id_lower:
            local_content_val = (
                _extract_value("local_content_percentage", evidence_list)
                or _extract_value("local_content_percent_claimed", evidence_list)
                or _extract_value("mii_percentage", evidence_list)
            )
            evs = _evidence_for(req.requirement_id, evidence_list)
            ev_ids = [e.evidence_id for e in evs]
            threshold = float(getattr(req.conditions, "threshold", None) or 50.0)

            try:
                pct = float(local_content_val) if local_content_val is not None else 0.0
            except (ValueError, TypeError):
                pct = 0.0

            if pct >= threshold:
                return ComplianceResult(
                    requirement_id=req.requirement_id,
                    requirement_name=req.name,
                    status=ComplianceStatus.PASS,
                    calculated_value=pct,
                    threshold=threshold,
                    evidence_ids=ev_ids,
                    notes=f"Class-I Local Content: {pct}% >= mandatory threshold of {threshold}%.",
                )
            elif pct >= 20.0:
                status = ComplianceStatus.FAIL if req.mandatory else ComplianceStatus.PARTIAL
                return ComplianceResult(
                    requirement_id=req.requirement_id,
                    requirement_name=req.name,
                    status=status,
                    calculated_value=pct,
                    threshold=threshold,
                    evidence_ids=ev_ids,
                    notes=f"Class-II Local Content: {pct}% is below required Class-I threshold of {threshold}%.",
                )
            else:
                return ComplianceResult(
                    requirement_id=req.requirement_id,
                    requirement_name=req.name,
                    status=ComplianceStatus.FAIL,
                    calculated_value=pct,
                    threshold=threshold,
                    evidence_ids=ev_ids,
                    notes=f"Non-local supplier: claimed local content of {pct}% fails minimum 20% requirement.",
                )

        return ComplianceResult(
            requirement_id=req.requirement_id,
            requirement_name=req.name,
            status=ComplianceStatus.VERIFICATION_UNAVAILABLE,
            notes=f"No verification result found for keyword: {ver_keyword}",
        )

    if ver.status == APIResponseStatus.API_UNAVAILABLE:
        # Check document freshness
        max_age_days = None
        for k, v in DOCUMENT_FRESHNESS_RULES.items():
            if k.lower() in req.name.lower() or k.lower() in ver_keyword:
                max_age_days = v
                break
        
        if max_age_days is not None:
            doc_date_str = _extract_value("registration_date", evidence_list) or _extract_value("filing_date", evidence_list)
            doc_date = _parse_date(doc_date_str) if doc_date_str else None
            if doc_date:
                submission_date = _parse_date(req.conditions.bid_submission_date) if req.conditions.bid_submission_date else date.today()
                ref_date = get_reference_date("document_age", submission_date)
                age_days = (ref_date - doc_date).days
                if age_days > max_age_days:
                    return ComplianceResult(
                        requirement_id=req.requirement_id,
                        requirement_name=req.name,
                        status=ComplianceStatus.INSUFFICIENT_EVIDENCE,
                        verification_id=ver.verification_id,
                        api_status=ver.status.value,
                        notes=f"Verification API unavailable and document is expired ({age_days} days old > {max_age_days} days max).",
                    )

        return ComplianceResult(
            requirement_id=req.requirement_id,
            requirement_name=req.name,
            status=ComplianceStatus.VERIFICATION_UNAVAILABLE,
            verification_id=ver.verification_id,
            api_status=ver.status.value,
            notes=f"Verification API unavailable: {ver.api}. Cannot treat as VERIFIED.",
        )

    if ver.status == APIResponseStatus.MANUAL_REVIEW:
        return ComplianceResult(
            requirement_id=req.requirement_id,
            requirement_name=req.name,
            status=ComplianceStatus.VERIFICATION_UNAVAILABLE,
            verification_id=ver.verification_id,
            api_status=ver.status.value,
            notes=ver.notes,
        )

    if ver.status in (APIResponseStatus.NOT_FOUND, APIResponseStatus.ERROR):
        return ComplianceResult(
            requirement_id=req.requirement_id,
            requirement_name=req.name,
            status=ComplianceStatus.FAIL,
            verification_id=ver.verification_id,
            api_status=ver.status.value,
            notes=ver.notes,
        )

    # API response is SUCCESS. Compare Evidence fields to API Response fields.
    discrepancies = []
    notes = ver.notes

    if ver.api_response:
        api = ver.api_response  # shorthand
        ver_kw = (req.conditions.verification or "").lower()

        if "gst" in ver_kw:  # GST — GSTN API
            bidder_gstin = _extract_value("gstin", evidence_list)
            bidder_name  = _extract_value("legal_name", evidence_list)
            api_gstin    = api.get("gstin")
            api_name     = api.get("legal_name")
            if bidder_gstin and api_gstin and bidder_gstin != api_gstin:
                discrepancies.append(VerificationDiscrepancy(
                    field="GSTIN", bidder_declared=str(bidder_gstin),
                    api_returned=str(api_gstin), discrepancy_type="ID_MISMATCH", severity="HIGH"
                ))
            if bidder_name and api_name and bidder_name != api_name:
                discrepancies.append(VerificationDiscrepancy(
                    field="Legal Name (GST)", bidder_declared=str(bidder_name),
                    api_returned=str(api_name), discrepancy_type="NAME_MISMATCH", severity="MEDIUM"
                ))

        elif "udyam" in ver_kw:  # Udyam — UDYAM API
            bidder_udyam = _extract_value("udyam_number", evidence_list)
            api_udyam    = api.get("udyam_number")
            if bidder_udyam and api_udyam and bidder_udyam != api_udyam:
                discrepancies.append(VerificationDiscrepancy(
                    field="Udyam Number", bidder_declared=str(bidder_udyam),
                    api_returned=str(api_udyam), discrepancy_type="ID_MISMATCH", severity="HIGH"
                ))
            bidder_name = _extract_value("enterprise_name", evidence_list)
            api_name    = api.get("enterprise_name")
            if bidder_name and api_name and bidder_name != api_name:
                discrepancies.append(VerificationDiscrepancy(
                    field="Enterprise Name (Udyam)", bidder_declared=str(bidder_name),
                    api_returned=str(api_name), discrepancy_type="NAME_MISMATCH", severity="MEDIUM"
                ))

        elif "pan" in ver_kw:  # PAN — Income Tax PAN API
            bidder_pan  = _extract_value("pan_number", evidence_list)
            bidder_name = _extract_value("entity_name", evidence_list)
            api_pan     = api.get("pan_number")
            api_name    = api.get("entity_name")
            if bidder_pan and api_pan and bidder_pan != api_pan:
                discrepancies.append(VerificationDiscrepancy(
                    field="PAN Number", bidder_declared=str(bidder_pan),
                    api_returned=str(api_pan), discrepancy_type="ID_MISMATCH", severity="HIGH"
                ))
            if bidder_name and api_name and bidder_name != api_name:
                discrepancies.append(VerificationDiscrepancy(
                    field="Entity Name (PAN)", bidder_declared=str(bidder_name),
                    api_returned=str(api_name), discrepancy_type="NAME_MISMATCH", severity="MEDIUM"
                ))

        elif "epfo" in ver_kw:  # EPFO — EPFO API
            bidder_epfo = _extract_value("epfo_number", evidence_list) or _extract_value("establishment_code", evidence_list) or _extract_value("epfo_code", evidence_list)
            api_epfo    = api.get("epfo_code") or api.get("epfo_number") or api.get("establishment_code")
            if bidder_epfo and api_epfo and bidder_epfo != api_epfo:
                discrepancies.append(VerificationDiscrepancy(
                    field="EPFO Code", bidder_declared=str(bidder_epfo),
                    api_returned=str(api_epfo), discrepancy_type="ID_MISMATCH", severity="HIGH"
                ))
            bidder_name = _extract_value("establishment_name", evidence_list)
            api_name    = api.get("establishment_name")
            if bidder_name and api_name and bidder_name != api_name:
                discrepancies.append(VerificationDiscrepancy(
                    field="Establishment Name (EPFO)", bidder_declared=str(bidder_name),
                    api_returned=str(api_name), discrepancy_type="NAME_MISMATCH", severity="MEDIUM"
                ))

        elif "esic" in ver_kw:  # ESIC — ESIC API
            bidder_esic = _extract_value("esic_number", evidence_list) or _extract_value("employer_code", evidence_list)
            api_esic    = api.get("esic_number") or api.get("employer_code")
            if bidder_esic and api_esic and bidder_esic != api_esic:
                discrepancies.append(VerificationDiscrepancy(
                    field="ESIC Number", bidder_declared=str(bidder_esic),
                    api_returned=str(api_esic), discrepancy_type="ID_MISMATCH", severity="HIGH"
                ))
            bidder_name = _extract_value("employer_name", evidence_list)
            api_name    = api.get("employer_name")
            if bidder_name and api_name and bidder_name != api_name:
                discrepancies.append(VerificationDiscrepancy(
                    field="Employer Name (ESIC)", bidder_declared=str(bidder_name),
                    api_returned=str(api_name), discrepancy_type="NAME_MISMATCH", severity="MEDIUM"
                ))

        elif "itr" in ver_kw or ("income_tax" in ver_kw and "pan" not in ver_kw):  # ITR — IT Returns API
            itr_status  = api.get("itr_filing_status")
            years_filed = api.get("assessment_years_filed", [])
            if itr_status and itr_status != "FILED":
                discrepancies.append(VerificationDiscrepancy(
                    field="ITR Filing Status", bidder_declared="FILED",
                    api_returned=str(itr_status), discrepancy_type="COMPLIANCE_FAIL", severity="HIGH"
                ))
            elif len(years_filed) < 3:
                discrepancies.append(VerificationDiscrepancy(
                    field="Assessment Years Filed", bidder_declared="3 years",
                    api_returned=f"{len(years_filed)} year(s): {years_filed}",
                    discrepancy_type="INSUFFICIENT_FILINGS", severity="HIGH"
                ))

        elif "mca21" in ver_kw or "mca" in ver_kw:  # MCA21 Company Registration
            bidder_cin  = _extract_value("cin", evidence_list)
            bidder_name = _extract_value("company_name", evidence_list)
            api_cin     = api.get("cin")
            api_name    = api.get("company_name")
            api_status  = api.get("company_status", "")
            if bidder_cin and api_cin and bidder_cin != api_cin:
                discrepancies.append(VerificationDiscrepancy(
                    field="CIN", bidder_declared=str(bidder_cin),
                    api_returned=str(api_cin), discrepancy_type="ID_MISMATCH", severity="HIGH"
                ))
            if bidder_name and api_name and bidder_name != api_name:
                discrepancies.append(VerificationDiscrepancy(
                    field="Company Name (MCA21)", bidder_declared=str(bidder_name),
                    api_returned=str(api_name), discrepancy_type="NAME_MISMATCH", severity="MEDIUM"
                ))
            if api_status.upper() not in ("ACTIVE", ""):
                discrepancies.append(VerificationDiscrepancy(
                    field="Company Status (MCA21)", bidder_declared="ACTIVE",
                    api_returned=str(api_status), discrepancy_type="STATUS_MISMATCH", severity="HIGH"
                ))

        elif "blacklist" in ver_kw or "gem" in ver_kw or "debarment" in ver_kw:  # GeM Blacklist API
            is_blacklisted = api.get("is_blacklisted", False)
            is_debarred    = api.get("is_debarred", False)
            if is_blacklisted:
                discrepancies.append(VerificationDiscrepancy(
                    field="Blacklist Status", bidder_declared="NOT_BLACKLISTED",
                    api_returned="BLACKLISTED", discrepancy_type="BLACKLISTED", severity="HIGH"
                ))
            if is_debarred:
                discrepancies.append(VerificationDiscrepancy(
                    field="Debarment Status", bidder_declared="NOT_DEBARRED",
                    api_returned="DEBARRED", discrepancy_type="DEBARRED", severity="HIGH"
                ))

        elif "dpiit" in ver_kw or "startup" in ver_kw:  # DPIIT Startup India API (optional)
            recognition_status = api.get("recognition_status", "")
            if recognition_status != "RECOGNIZED":
                discrepancies.append(VerificationDiscrepancy(
                    field="DPIIT Recognition Status", bidder_declared="RECOGNIZED",
                    api_returned=str(recognition_status), discrepancy_type="NOT_RECOGNIZED", severity="LOW"
                ))

        elif "border" in ver_kw or "144" in ver_kw:  # Land Border Rule 144(xi) API
            bidder_dec = _extract_value("land_border_declaration", evidence_list)
            api_cleared = api.get("beneficial_ownership_cleared", True)
            if not api_cleared or bidder_dec is False:
                discrepancies.append(VerificationDiscrepancy(
                    field="Land Border Security Clearance", bidder_declared=str(bidder_dec),
                    api_returned=str(api_cleared), discrepancy_type="SECURITY_CLEARANCE_FAIL", severity="HIGH"
                ))

        elif "mii" in ver_kw or "local_content" in ver_kw:  # Make in India Local Content API
            claimed_pct = (
                _extract_value("local_content_percentage", evidence_list)
                or _extract_value("local_content_percent_claimed", evidence_list)
                or _extract_value("mii_percentage", evidence_list)
            )
            api_pct = api.get("verified_local_content_pct") or api.get("local_content_percentage")
            if claimed_pct is not None and api_pct is not None:
                try:
                    if float(claimed_pct) != float(api_pct):
                        discrepancies.append(VerificationDiscrepancy(
                            field="Local Content Percentage", bidder_declared=f"{claimed_pct}%",
                            api_returned=f"{api_pct}%", discrepancy_type="CONTENT_MISMATCH", severity="HIGH"
                        ))
                except (ValueError, TypeError):
                    pass


    if discrepancies:
        return ComplianceResult(
            requirement_id=req.requirement_id,
            requirement_name=req.name,
            status=ComplianceStatus.CONTRADICTION,
            verification_id=ver.verification_id,
            api_status=ver.status.value,
            discrepancy=discrepancies[0],
            notes="Mismatch found between bidder documents and official API records.",
        )

    # VERIFIED — API confirmed, no discrepancies found
    return ComplianceResult(
        requirement_id=req.requirement_id,
        requirement_name=req.name,
        status=ComplianceStatus.PASS,
        verification_id=ver.verification_id,
        api_status=ver.status.value,
        notes=notes,
    )


def _eval_technical(
    req: Requirement,
    evidence_list: List[Evidence],
    verifications: List[RawAPIResponse],
) -> ComplianceResult:
    """
    Evaluates technical requirements (ISO, etc.)
    Checks document validity (date) + optional verification.
    """
    evs = _evidence_for(req.requirement_id, evidence_list)
    evidence_ids = [e.evidence_id for e in evs]

    # Check if a verification exists
    ver_keyword = req.conditions.verification or ""
    ver = _verification_for(ver_keyword, verifications) if ver_keyword else None

    if ver and ver.status == APIResponseStatus.SUCCESS:
        return ComplianceResult(
            requirement_id=req.requirement_id,
            requirement_name=req.name,
            status=ComplianceStatus.PASS,
            verification_id=ver.verification_id,
            evidence_ids=evidence_ids,
            notes="Verified via official API.",
        )

    # Fallback: check document expiry date from evidence
    bid_date_str = req.conditions.bid_submission_date
    bid_date = _parse_date(bid_date_str) if bid_date_str else date.today()

    for ev in evs:
        val = ev.extracted_value
        if isinstance(val, dict):
            expiry = _parse_date(val.get("expiry_date"))
            if expiry:
                passed = expiry >= bid_date
                doc_status = ComplianceStatus.PASS if passed else ComplianceStatus.FAIL
                # If no auto-verification, mark as VERIFICATION_UNAVAILABLE even if doc looks ok
                if ver and ver.status == APIResponseStatus.MANUAL_REVIEW:
                    doc_status = ComplianceStatus.VERIFICATION_UNAVAILABLE
                return ComplianceResult(
                    requirement_id=req.requirement_id,
                    requirement_name=req.name,
                    status=doc_status,
                    verification_id=ver.verification_id if ver else None,
                    evidence_ids=evidence_ids,
                    calculation_detail={
                        "expiry_date": str(expiry),
                        "bid_submission_date": str(bid_date),
                        "document_check": "PASS" if expiry >= bid_date else "FAIL",
                    },
                    notes=(
                        f"Document expiry {expiry} {'≥' if expiry >= bid_date else '<'} "
                        f"bid date {bid_date}. "
                        + ("Manual verification required." if ver and ver.status == APIResponseStatus.MANUAL_REVIEW else "")
                    ),
                )

    if not evs:
        return ComplianceResult(
            requirement_id=req.requirement_id,
            requirement_name=req.name,
            status=ComplianceStatus.INSUFFICIENT_EVIDENCE,
            evidence_ids=[],
            notes="No technical document evidence found.",
        )

    return ComplianceResult(
        requirement_id=req.requirement_id,
        requirement_name=req.name,
        status=ComplianceStatus.VERIFICATION_UNAVAILABLE,
        evidence_ids=evidence_ids,
        notes="Evidence found but could not determine validity deterministically.",
    )


# ─────────────────────────────────────────────────────────
#  Main Engine
# ─────────────────────────────────────────────────────────


class ComplianceEngine:
    """
    Deterministic engine. No LLM. Pure rule evaluation.
    """

    def evaluate(
        self,
        requirements: List[Requirement],
        evidence_list: List[Evidence],
        verifications: List[RawAPIResponse],
    ) -> List[ComplianceResult]:
        results: List[ComplianceResult] = []

        for req in requirements:
            try:
                if req.category == "financial":
                    result = _eval_financial(req, evidence_list)
                elif req.category == "experience":
                    result = _eval_experience(req, evidence_list)
                elif req.category == "legal":
                    result = _eval_legal(req, evidence_list, verifications)
                elif req.category == "technical":
                    result = _eval_technical(req, evidence_list, verifications)
                else:
                    result = ComplianceResult(
                        requirement_id=req.requirement_id,
                        requirement_name=req.name,
                        status=ComplianceStatus.NOT_APPLICABLE,
                        notes=f"Unknown category: {req.category}",
                    )
            except Exception as exc:
                result = ComplianceResult(
                    requirement_id=req.requirement_id,
                    requirement_name=req.name,
                    status=ComplianceStatus.ERROR,
                    notes=f"Evaluation error: {exc}",
                )

            results.append(result)

        return results
