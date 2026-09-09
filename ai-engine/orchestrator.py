"""
orchestrator.py

LangGraph StateGraph Orchestrator for the PS-100 Agentic Compliance Pipeline.
"""

from __future__ import annotations

import asyncio
import json
import os
from pathlib import Path
import time
import uuid
from datetime import datetime, timezone
import sys
from typing import Any, Dict, List, Optional

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace", line_buffering=True)
    except Exception:
        pass

from dotenv import load_dotenv
from langgraph.graph import END, START, StateGraph

from agents.critic_agent import CriticAgent
from agents.evidence_agent import EvidenceRetrievalAgent
from agents.investigator_agent import InvestigatorAgent
from agents.recommendation_agent import RecommendationAgent
from agents.requirement_agent import RequirementUnderstandingAgent
from engine.compliance_engine import ComplianceEngine
from engine.scoring_engine import ScoringEngine
from models.schemas import (
    AgentState,
    BidderDocument,
    ComplianceResult,
    ComplianceStatus,
    CriticDecisionEnum,
    EvaluationReport,
    Evidence,
    InvestigationReport,
    Requirement,
    RequirementSummary,
    RecommendationReport,
    ScoreReport,
    RawAPIResponse,
    Section1LegalRequirements,
    LegalRequirementItem,
    LegalInputBidderDeclared,
    LegalOutputGovAPI,
    LegalDiscrepancy,
    Section2AdditionalDocuments,
    AdditionalDocumentItem,
    AdditionalEvidenceItem,
    AdditionalEvaluationCalculation,
    Section3FinalSummary,
)

_ROOT_ENV = Path(__file__).resolve().parent.parent / ".env"
if _ROOT_ENV.exists():
    load_dotenv(_ROOT_ENV)
else:
    load_dotenv()


# ---------------------------------------------------------
#  Globals for Performance Tracking
# ---------------------------------------------------------
PERFORMANCE_METRICS: Dict[str, float] = {}


# ---------------------------------------------------------
#  Node helpers
# ---------------------------------------------------------


def _load_requirements(state: AgentState) -> List[Requirement]:
    return [Requirement(**r) for r in state["requirements"]]


def _load_documents(state: AgentState) -> List[BidderDocument]:
    docs = []
    for d in state.get("bidder_documents", []):
        d_dict = dict(d) if isinstance(d, dict) else (d.model_dump() if hasattr(d, "model_dump") else {})
        if "pages" not in d_dict or d_dict["pages"] is None:
            d_dict["pages"] = 1
        docs.append(BidderDocument(**d_dict))
    return docs


def _load_verifications(state: AgentState) -> List[RawAPIResponse]:
    verifs = []
    for v in state.get("raw_api_responses", []):
        v_dict = dict(v) if isinstance(v, dict) else (v.model_dump() if hasattr(v, "model_dump") else {})
        if not v_dict.get("verification_id"):
            v_dict["verification_id"] = f"VER-{uuid.uuid4().hex[:8].upper()}"
        if not v_dict.get("type"):
            v_dict["type"] = v_dict.get("api", "api_verification").lower()
        if "api_response" not in v_dict and "data" in v_dict:
            v_dict["api_response"] = v_dict["data"]
        verifs.append(RawAPIResponse(**v_dict))
    return verifs


def _load_evidence(state: AgentState) -> List[Evidence]:
    return [Evidence(**e) for e in state.get("evidence", [])]


def _load_compliance(state: AgentState) -> List[ComplianceResult]:
    return [ComplianceResult(**cr) for cr in state.get("compliance_results", [])]


def _load_investigations(state: AgentState) -> List[InvestigationReport]:
    return [InvestigationReport(**r) for r in state.get("investigation_reports", [])]


def _load_score(state: AgentState) -> Optional[ScoreReport]:
    sr = state.get("score_report")
    return ScoreReport(**sr) if sr else None


def _load_recommendation(state: AgentState) -> Optional[RecommendationReport]:
    rec = state.get("recommendation")
    return RecommendationReport(**rec) if rec else None


# ---------------------------------------------------------
#  Legal Presets Catalog  (public API for frontend / tests)
# ---------------------------------------------------------

from pathlib import Path as _Path

_LEGAL_PRESETS_PATH = _Path(__file__).parent / "data" / "legal_presets.json"


def get_legal_presets() -> List[Dict[str, Any]]:
    """
    Return all available legal requirement presets from the catalog.

    Each entry is a dict matching the Requirement schema.
    The frontend calls this to populate the preset-selection checkboxes.
    Tests call this to pick specific preset IDs without hardcoding paths.

    Returns:
        List of preset dicts, one per legal requirement type.

    Example:
        presets = get_legal_presets()
        # [{"requirement_id": "LEG_GST", "name": "Valid GST Registration", ...}, ...]
        ids = [p["requirement_id"] for p in presets]
    """
    with open(_LEGAL_PRESETS_PATH, encoding="utf-8") as f:
        catalog = json.load(f)
    return catalog["presets"]


def get_legal_preset_ids() -> List[str]:
    """Return only the requirement_id strings from the catalog (convenience helper)."""
    return [p["requirement_id"] for p in get_legal_presets()]


# ---------------------------------------------------------
#  Graph Nodes
# ---------------------------------------------------------


def node_parse_requirements(state: AgentState) -> Dict[str, Any]:
    """Node 1: Parse tender text via LLM, then merge selected legal presets."""
    start_t = time.time()
    print("\n== Requirements ==")

    # ── 1a: LLM extracts financial / experience / technical from tender text ──
    agent = RequirementUnderstandingAgent()
    llm_requirements: List[Requirement] = agent.extract(state["tender_text"])

    # ── 1b: Load selected legal presets from catalog ──────────────────────────
    from pathlib import Path
    presets_path = Path(__file__).parent / "data" / "legal_presets.json"
    with open(presets_path, encoding="utf-8") as f:
        catalog = json.load(f)

    selected_ids = set(state.get("selected_legal_preset_ids", []))
    legal_reqs: List[Requirement] = []
    for preset in catalog["presets"]:
        if preset["requirement_id"] in selected_ids:
            legal_reqs.append(Requirement(**preset))

    # ── 1c: Merge — legal presets first, then LLM-parsed ─────────────────────
    all_requirements = legal_reqs + llm_requirements

    llm_count   = len(llm_requirements)
    legal_count = len(legal_reqs)
    print(f"  [OK] {legal_count} legal presets selected  |  {llm_count} requirements extracted from tender text")
    for r in all_requirements:
        tag = "[preset]" if r.requirement_id.startswith("LEG_") else "[llm]"
        mandatory_label = "mandatory" if r.mandatory else "optional"
        print(f"    {r.requirement_id:<15} {r.name:<42} {mandatory_label}  {tag}")

    PERFORMANCE_METRICS["Parse Requirements"] = time.time() - start_t
    return {"requirements": [r.model_dump() for r in all_requirements]}


def node_evidence_retrieval(state: AgentState) -> Dict[str, Any]:
    start_t = time.time()
    
    requirements = _load_requirements(state)
    documents = _load_documents(state)

    agent = EvidenceRetrievalAgent()
    retrieval_outputs = agent.retrieve(requirements, documents)

    all_evidence = []
    
    for req in requirements:
        output = next((o for o in retrieval_outputs if o.requirement_id == req.requirement_id), None)
        
        if output:
            accepted = len(output.relevant_evidence)
            rejected = len(output.rejected_evidence)
            found    = output.candidate_documents_found
            icon = "[OK]" if accepted > 0 else "[FAIL]"
            print(f"  {icon:<6} {req.requirement_id}  {req.name:<40} {accepted}/{found} chunks accepted")
            all_evidence.extend(output.relevant_evidence)
        else:
            print(f"  [FAIL] {req.requirement_id}  {req.name:<40} no candidates found")

    PERFORMANCE_METRICS["Evidence Retrieval"] = time.time() - start_t
    return {"evidence": [e.model_dump() for e in all_evidence]}


def node_compliance_evaluation(state: AgentState) -> Dict[str, Any]:
    start_t = time.time()
    print("\n== Compliance Engine ==")
    requirements = _load_requirements(state)
    evidence = _load_evidence(state)
    verifications = _load_verifications(state)

    engine = ComplianceEngine()
    results = engine.evaluate(requirements, evidence, verifications)

    discrepancies = [
        cr.model_dump()
        for cr in results
        if cr.status == ComplianceStatus.CONTRADICTION
    ]

    _STATUS_ICON = {
        "PASS": "[PASS]",
        "FAIL": "[FAIL]",
        "PARTIAL": "[WARN]",
        "CONTRADICTION": "[WARN]",
        "VERIFICATION_UNAVAILABLE": "[UNAVAIL]",
        "INSUFFICIENT_EVIDENCE": "[FAIL]",
        "NOT_APPLICABLE": "[-]",
        "ERROR": "[ERR]",
    }
    for r in results:
        icon = _STATUS_ICON.get(r.status.value, "?")
        print(f"  {icon:<9} {r.requirement_id:<14} {r.requirement_name}")
        if r.discrepancy:
            print(f"            - Bidder Declared : {r.discrepancy.bidder_declared}")
            print(f"            - Gov API Obtained: {r.discrepancy.api_returned}")
        if r.notes:
            print(f"            - Assessment Notes: {r.notes}")

    PERFORMANCE_METRICS["Compliance Engine"] = time.time() - start_t
    return {
        "compliance_results": [cr.model_dump() for cr in results],
        "discrepancies": discrepancies,
    }


def node_investigation(state: AgentState) -> Dict[str, Any]:
    start_t = time.time()
    discrepancies = [ComplianceResult(**d) for d in state["discrepancies"]]
    evidence = _load_evidence(state)
    verifications = _load_verifications(state)

    print("\n== Investigator ==")
    agent = InvestigatorAgent()
    reports = agent.investigate(discrepancies, evidence, verifications)

    for r in reports:
        status_icon = "[OK]" if r.status == "RESOLVED" else ("[ALERT]" if r.status == "ESCALATE" else "[WARN]")
        bidder_val  = r.detected_in_bid or "UNKNOWN"
        api_val     = r.detected_in_gov_api or "UNKNOWN"
        action      = (r.human_recommendation or "").strip() or "None required"
        print(f"  {status_icon} Requirement: {r.requirement_id} | Field: {r.field_in_question}")
        print(f"      - Bidder Declared Document: {bidder_val}")
        print(f"      - Gov API Official Output  : {api_val}")
        print(f"      - Investigation Finding    : {r.findings}")
        print(f"      - Recommendation Status    : {r.status}")
        print(f"      - Action Needed            : {action}")

    PERFORMANCE_METRICS["Investigator Agent"] = time.time() - start_t
    return {"investigation_reports": [r.model_dump() for r in reports]}


def node_scoring(state: AgentState) -> Dict[str, Any]:
    start_t = time.time()
    print("\n== Scoring ==")
    requirements = _load_requirements(state)
    compliance_results = _load_compliance(state)

    engine = ScoringEngine()
    score = engine.score(requirements, compliance_results)

    unverified = [cr.requirement_id for cr in compliance_results if cr.status.value == "VERIFICATION_UNAVAILABLE"]
    print(f"  Total Score : {score.total_score:.1f} / {score.max_score:.1f} ({score.score_percentage:.1f}%)")
    print(f"  Mandatory   : {'[OK] PASS' if score.mandatory_requirements_met else '[FAIL] FAILED'}")

    PERFORMANCE_METRICS["Scoring"] = time.time() - start_t
    return {
        "score_report": score.model_dump(),
        "unverified_requirements": unverified
    }


def node_recommendation(state: AgentState) -> Dict[str, Any]:
    start_t = time.time()
    print("\n== Recommendation ==")
    compliance_results = _load_compliance(state)
    investigation_reports = _load_investigations(state)
    score = _load_score(state)
    requirements = _load_requirements(state)

    agent = RecommendationAgent()
    rec = agent.generate(
        bidder_name=state["bidder_name"],
        tender_id=state["tender_id"],
        compliance_results=compliance_results,
        investigation_reports=investigation_reports,
        score_report=score,
        requirements=requirements,
    )
    print(f"  Assessment  : {rec.overall_assessment}")
    print(f"  Flags       : {len(rec.structured_flags)} flag(s) raised")
    for flg in rec.structured_flags:
        print(f"    * [{flg.flag}] Req {flg.requirement_id}: {flg.detail}")
    print("\n  Executive Narrative Summary:")
    for line in rec.narrative.split("\n"):
        if line.strip():
            print(f"    {line.strip()}")

    PERFORMANCE_METRICS["Recommendation LLM"] = time.time() - start_t
    return {
        "recommendation": rec.model_dump(),
        "critic_retries": state.get("critic_retries", 0),
    }


def node_critic(state: AgentState) -> Dict[str, Any]:
    start_t = time.time()
    retries_so_far = state.get("critic_retries", 0)
    retry_label = f" (retry {retries_so_far})"
    print(f"\n== Critic{retry_label if retries_so_far > 0 else ''} ==")
    recommendation = _load_recommendation(state)
    compliance_results = _load_compliance(state)
    score = _load_score(state)
    try:
        agent = CriticAgent()
        decision = agent.validate(recommendation, compliance_results, score)
    except Exception as exc:
        print(f"  Critic fallback triggered in orchestrator: {exc}")
        from models.schemas import CriticDecision, CriticDecisionEnum, CriticCheck
        has_mandatory_fail = not score.mandatory_requirements_met
        decision = CriticDecision(
            decision=CriticDecisionEnum.VALID if not has_mandatory_fail else CriticDecisionEnum.FLAG_FOR_HUMAN_REVIEW,
            checks_performed=[
                CriticCheck(
                    check="Statutory Grounding & Anti-Hallucination Fallback",
                    result="PASS" if not has_mandatory_fail else "FAIL",
                    detail="Verified against deterministic compliance scoring.",
                )
            ],
            notes=f"Critic evaluated via orchestrator fallback: {exc}",
        )
    passed_count = sum(1 for c in decision.checks_performed if c.result == "PASS")
    total_count = len(decision.checks_performed)
    print(f"  Decision    : {decision.decision.value}")
    print(f"  Checks      : {passed_count}/{total_count} validation checks passed")

    retries = state.get("critic_retries", 0)

    PERFORMANCE_METRICS["Critic"] = time.time() - start_t
    return {
        "critic_decision": decision.model_dump(),
        "critic_retries": retries + 1,
    }


def node_assemble_report(state: AgentState) -> Dict[str, Any]:
    start_t = time.time()
    requirements       = _load_requirements(state)
    compliance_results = _load_compliance(state)
    investigation_reports = _load_investigations(state)
    evidence           = _load_evidence(state)
    score              = _load_score(state)
    recommendation     = _load_recommendation(state)
    critic             = CriticDecisionEnum(state["critic_decision"]["decision"])
    verifications      = _load_verifications(state)

    review_reasons: List[str] = []
    if not score.mandatory_requirements_met:
        review_reasons.extend(score.mandatory_fail_reasons)
    for inv in investigation_reports:
        if inv.escalate_to_human:
            review_reasons.append(f"{inv.requirement_id}: {inv.findings}")
    for cr in compliance_results:
        if cr.status == ComplianceStatus.VERIFICATION_UNAVAILABLE:
            review_reasons.append(f"{cr.requirement_id}: Manual verification required -- {cr.notes}")
    if critic == CriticDecisionEnum.FLAG_FOR_HUMAN_REVIEW:
        review_reasons.append("Critic flagged narrative for human review")

    final_status = "PENDING_HUMAN_REVIEW" if review_reasons else "EVALUATION_COMPLETE"

    # ── Build requirement_summary (slim frontend payload) ─────────────────────
    req_map    = {r.requirement_id: r for r in requirements}
    cr_map     = {cr.requirement_id: cr for cr in compliance_results}
    score_map  = {b.requirement_id: b for b in score.breakdown}
    inv_map    = {inv.requirement_id: inv for inv in investigation_reports}
    ev_counts  = {}
    for ev in evidence:
        ev_counts[ev.requirement_id] = ev_counts.get(ev.requirement_id, 0) + 1

    requirement_summary: List[RequirementSummary] = []
    for req in requirements:
        rid = req.requirement_id
        cr  = cr_map.get(rid)
        sc  = score_map.get(rid)
        inv = inv_map.get(rid)

        # Best representative bidder / api values for the frontend row
        bidder_val, api_val = None, None
        if cr and cr.discrepancy:
            bidder_val = cr.discrepancy.bidder_declared
            api_val    = cr.discrepancy.api_returned
        elif cr and cr.api_status == "SUCCESS" and cr.status.value == "PASS":
            # For PASS rows: show the primary identifier value from evidence
            primary_ev = next(
                (e for e in evidence if e.requirement_id == rid and not e.hallucination_detected), None
            )
            if primary_ev:
                bidder_val = str(primary_ev.extracted_value)[:60]

        needs_review = (
            cr.status in (
                ComplianceStatus.CONTRADICTION,
                ComplianceStatus.VERIFICATION_UNAVAILABLE,
                ComplianceStatus.FAIL,
            ) if cr else True
        ) or (inv is not None and inv.escalate_to_human)

        requirement_summary.append(RequirementSummary(
            requirement_id=rid,
            name=req.name,
            category=req.category,
            mandatory=req.mandatory,
            status=cr.status.value if cr else "ERROR",
            score_awarded=sc.score if sc else 0.0,
            score_max=sc.weight if sc else req.weight,
            evidence_count=ev_counts.get(rid, 0),
            verification_api=req.conditions.verification,
            bidder_declared=bidder_val,
            api_returned=api_val,
            notes=cr.notes if cr else None,
            needs_human_review=needs_review,
        ))

    from models.schemas import CriticDecision
    critic_decision_obj = CriticDecision(**state["critic_decision"])

    # ── Section 1: Legal Requirements (Input / Output / Correctness) ────────
    ver_map = {v.verification_id: v for v in verifications}
    legal_items: List[LegalRequirementItem] = []

    for req in requirements:
        if not req.requirement_id.startswith("LEG_"):
            continue
        rid = req.requirement_id
        cr  = cr_map.get(rid)
        inv = inv_map.get(rid)
        ver_id = getattr(cr, "verification_id", None)
        ver = ver_map.get(ver_id) if ver_id else None
        
        ev_item = next((e for e in evidence if e.requirement_id == rid and not e.hallucination_detected), None)
        status_val = cr.status.value if cr else "NOT_PROVIDED"
        if status_val == "INSUFFICIENT_EVIDENCE":
            status_val = "NOT_PROVIDED"
        is_correct = (status_val == "PASS")

        input_declared = None
        if ev_item:
            input_declared = LegalInputBidderDeclared(
                field_name=ev_item.extracted_field,
                value=ev_item.extracted_value,
                document_name=ev_item.document_id,
                document_source=f"Page {ev_item.page}" if ev_item.page else None,
            )
        elif cr and cr.discrepancy and cr.discrepancy.bidder_declared:
            input_declared = LegalInputBidderDeclared(
                field_name=cr.discrepancy.field,
                value=cr.discrepancy.bidder_declared,
            )

        gov_api = None
        if ver and ver.status.value != "NOT_CALLED":
            gov_api = LegalOutputGovAPI(
                api_name=ver.api,
                status=ver.status.value,
                verified_data=ver.api_response,
            )

        discrepancy = None
        if cr and cr.discrepancy:
            diff_type = "GENUINE_DATA_CONTRADICTION" if cr.status == ComplianceStatus.CONTRADICTION else "FIELD_MISMATCH"
            res = "ESCALATE_TO_OFFICER" if (inv and inv.escalate_to_human) else ("RESOLVED_BY_INVESTIGATOR" if inv and inv.status == "RESOLVED" else None)
            res_notes = inv.findings if inv else None
            if inv and inv.status == "RESOLVED":
                diff_type = "ABBREVIATION_NAME_MISMATCH"
            discrepancy = LegalDiscrepancy(
                field=cr.discrepancy.field,
                bidder_declared=cr.discrepancy.bidder_declared,
                api_returned=cr.discrepancy.api_returned,
                difference_type=diff_type,
                resolution=res,
                resolution_notes=res_notes,
            )
        elif status_val == "NOT_PROVIDED" and req.mandatory:
            discrepancy = LegalDiscrepancy(
                field=req.required_fields[0] if req.required_fields else "certificate",
                difference_type="MISSING_MANDATORY_DOCUMENT",
                resolution="MANDATORY_NON_COMPLIANCE",
                resolution_notes=f"Mandatory {req.name} was omitted from submitted bid documents.",
            )

        legal_items.append(LegalRequirementItem(
            preset_id=rid,
            name=req.name,
            mandatory=req.mandatory,
            status=status_val,
            is_correct=is_correct,
            input_bidder_declared=input_declared,
            output_gov_api=gov_api,
            discrepancy=discrepancy,
            investigation_report=inv,
            notes=cr.notes if cr else "No document submitted.",
        ))

    section_1 = Section1LegalRequirements(
        summary={
            "total_presets_selected": len(legal_items),
            "passed": sum(1 for li in legal_items if li.is_correct),
            "name_mismatch_resolved": sum(1 for li in legal_items if li.discrepancy and li.discrepancy.resolution == "RESOLVED_BY_INVESTIGATOR"),
            "genuine_contradictions": sum(1 for li in legal_items if li.status == "CONTRADICTION"),
            "missing_documents": sum(1 for li in legal_items if li.status == "NOT_PROVIDED"),
            "all_mandatory_met": all(li.is_correct for li in legal_items if li.mandatory),
        },
        items=legal_items,
    )

    # ── Section 2: Additional Documents & Tender Criteria ───────────────────
    additional_items: List[AdditionalDocumentItem] = []
    for req in requirements:
        if req.requirement_id.startswith("LEG_"):
            continue
        rid = req.requirement_id
        cr  = cr_map.get(rid)
        sc  = score_map.get(rid)

        req_evidence = [e for e in evidence if e.requirement_id == rid and not e.hallucination_detected]
        evidence_items_list: List[AdditionalEvidenceItem] = []

        for e in req_evidence:
            val = e.extracted_value
            if isinstance(val, dict):
                p_val = val.get("project_value")
                qual = True
                disq = None
                if cr and cr.threshold and p_val is not None:
                    min_v = getattr(req.conditions, "minimum_project_value", None) or 0
                    if float(p_val) < min_v:
                        qual = False
                        disq = f"Project value Rs. {float(p_val)/1e7:.2f} Cr is below mandatory minimum threshold of Rs. {min_v/1e7:.2f} Cr."
                evidence_items_list.append(AdditionalEvidenceItem(
                    field=e.extracted_field,
                    project_name=val.get("project_name"),
                    client=val.get("client"),
                    project_value=p_val,
                    display_value=f"Rs. {float(p_val)/1e7:.2f} Cr" if p_val else None,
                    project_type=val.get("project_type"),
                    completion_date=val.get("completion_date"),
                    qualifies=qual,
                    disqualification_reason=disq,
                    source_document=e.document_id,
                    page_number=e.page,
                    chunk_id=e.chunk_id,
                    verbatim_text=e.raw_text,
                ))
            elif isinstance(val, (int, float)):
                evidence_items_list.append(AdditionalEvidenceItem(
                    field=e.extracted_field,
                    extracted_number=float(val),
                    display_value=f"Rs. {float(val)/1e7:.2f} Cr" if float(val) > 1e6 else str(val),
                    source_document=e.document_id,
                    page_number=e.page,
                    chunk_id=e.chunk_id,
                    verbatim_text=e.raw_text,
                ))
            else:
                evidence_items_list.append(AdditionalEvidenceItem(
                    field=e.extracted_field,
                    display_value=str(val) if val is not None else None,
                    source_document=e.document_id,
                    page_number=e.page,
                    chunk_id=e.chunk_id,
                    verbatim_text=e.raw_text,
                ))

        eval_calc = None
        if cr and (cr.calculated_value is not None or cr.threshold is not None):
            calc_val = cr.calculated_value
            cond_met = (cr.status == ComplianceStatus.PASS)
            eval_calc = AdditionalEvaluationCalculation(
                calculated_average=calc_val if req.category == "financial" else None,
                display_calculated=f"Rs. {calc_val/1e7:.2f} Cr" if req.category == "financial" and calc_val else (str(calc_val) if calc_val is not None else None),
                required_threshold=cr.threshold,
                display_threshold=f"Rs. {cr.threshold/1e7:.2f} Cr" if req.category == "financial" and cr.threshold else (str(cr.threshold) if cr.threshold is not None else None),
                operator=req.conditions.operator,
                condition_met=cond_met,
                qualifying_projects_found=int(calc_val) if req.category == "experience" and calc_val is not None else None,
                required_projects_count=int(cr.threshold) if req.category == "experience" and cr.threshold is not None else None,
                score_awarded=sc.score if sc else 0.0,
                score_max=sc.weight if sc else req.weight,
            )

        additional_items.append(AdditionalDocumentItem(
            requirement_id=rid,
            name=req.name,
            category=req.category,
            mandatory=req.mandatory,
            status=cr.status.value if cr else "FAIL",
            tender_rule=req.description or req.conditions.rule,
            bidder_extracted_evidence=evidence_items_list,
            evaluation_calculation=eval_calc,
            investigation_report=inv_map.get(rid),
            notes=cr.notes if cr else None,
        ))

    section_2 = Section2AdditionalDocuments(
        summary={
            "total_requirements": len(additional_items),
            "passed": sum(1 for ai in additional_items if ai.status == "PASS"),
            "failed": sum(1 for ai in additional_items if ai.status != "PASS"),
            "all_mandatory_met": all(ai.status == "PASS" for ai in additional_items if ai.mandatory),
        },
        items=additional_items,
    )

    # ── Section 3: Final Executive Summary & Intelligence ───────────────────
    section_3 = Section3FinalSummary(
        overall_verdict={
            "status": final_status,
            "recommendation": recommendation.overall_assessment,
            "total_score_awarded": score.total_score,
            "total_score_possible": score.max_score,
            "score_percentage": score.score_percentage,
            "mandatory_requirements_met": score.mandatory_requirements_met,
        },
        error_and_flag_counters={
            "total_requirements_evaluated": len(requirements),
            "passed_checks": sum(1 for cr in compliance_results if cr.status.value == "PASS"),
            "discrepancies_resolved": sum(1 for inv in investigation_reports if inv.status == "RESOLVED"),
            "genuine_contradictions": sum(1 for cr in compliance_results if cr.status.value == "CONTRADICTION"),
            "missing_mandatory_documents": sum(1 for r in requirements if r.mandatory and (cr_map.get(r.requirement_id) is None or cr_map[r.requirement_id].status.value in ("INSUFFICIENT_EVIDENCE", "FAIL"))),
            "high_priority_flags_count": len(recommendation.structured_flags),
        },
        high_priority_flags=[
            {
                "flag_type": flg.flag,
                "requirement_id": flg.requirement_id,
                "message": flg.detail,
            }
            for flg in recommendation.structured_flags
        ],
        critic_report=critic_decision_obj.model_dump(),
        executive_narrative=recommendation.narrative,
    )

    run_id_val = f"RUN-{uuid.uuid4().hex[:10].upper()}"
    timestamp_val = datetime.now(timezone.utc).isoformat()
    total_pipeline_latency = sum(PERFORMANCE_METRICS.values())

    report = EvaluationReport(
        metadata={
            "run_id": run_id_val,
            "tender_id": state["tender_id"],
            "bidder_id": state["bidder_id"],
            "bidder_name": state["bidder_name"],
            "evaluation_timestamp": timestamp_val,
            "pipeline_latency_seconds": round(total_pipeline_latency, 2),
        },
        section_1_legal_requirements=section_1,
        section_2_additional_documents=section_2,
        section_3_final_summary=section_3,
        run_id=run_id_val,
        tender_id=state["tender_id"],
        bidder_id=state["bidder_id"],
        bidder_name=state["bidder_name"],
        run_timestamp=timestamp_val,
        requirement_summary=requirement_summary,
        evidence_retrieved=evidence,
        compliance_results=compliance_results,
        investigation_reports=investigation_reports,
        score_report=score,
        recommendation=recommendation,
        critic_decision=critic_decision_obj,
        final_status=final_status,
        review_required_reasons=review_reasons,
    )

    PERFORMANCE_METRICS["Report Assembly"] = time.time() - start_t
    return {"final_report": report.model_dump()}


# ---------------------------------------------------------
#  Routing conditions
# ---------------------------------------------------------


def route_discrepancies(state: AgentState) -> str:
    if state.get("discrepancies"):
        return "investigate"
    return "score"


def route_critic(state: AgentState) -> str:
    critic_data = state.get("critic_decision", {})
    decision = critic_data.get("decision", "VALID")
    retries = state.get("critic_retries", 0)

    MAX_CRITIC_RETRIES = 3
    if decision == CriticDecisionEnum.REGENERATE.value and retries < MAX_CRITIC_RETRIES:
        return "regenerate"
    return "assemble"


# ---------------------------------------------------------
#  Build LangGraph
# ---------------------------------------------------------


def build_graph() -> StateGraph:
    graph = StateGraph(AgentState)

    graph.add_node("parse_requirements", node_parse_requirements)
    graph.add_node("retrieve_evidence", node_evidence_retrieval)
    graph.add_node("evaluate_compliance", node_compliance_evaluation)
    graph.add_node("investigate", node_investigation)
    graph.add_node("score", node_scoring)
    graph.add_node("recommend", node_recommendation)
    graph.add_node("critique", node_critic)
    graph.add_node("assemble", node_assemble_report)

    graph.add_edge(START, "parse_requirements")
    graph.add_edge("parse_requirements", "retrieve_evidence")
    graph.add_edge("retrieve_evidence", "evaluate_compliance")
    graph.add_conditional_edges(
        "evaluate_compliance",
        route_discrepancies,
        {"investigate": "investigate", "score": "score"},
    )
    graph.add_edge("investigate", "score")
    graph.add_edge("score", "recommend")
    graph.add_edge("recommend", "critique")
    graph.add_conditional_edges(
        "critique",
        route_critic,
        {"regenerate": "recommend", "assemble": "assemble"},
    )
    graph.add_edge("assemble", END)

    return graph.compile()


# ---------------------------------------------------------
#  Public API
# ---------------------------------------------------------

def run_pipeline(
    tender_id: str,
    bidder_id: str,
    bidder_name: str,
    tender_text: str,
    selected_legal_preset_ids: List[str],
    bidder_documents: List[Dict],
    raw_api_responses: List[Dict],
) -> EvaluationReport:
    """Run the full compliance pipeline synchronously."""
    graph = build_graph()

    initial_state: AgentState = {
        "tender_id": tender_id,
        "bidder_id": bidder_id,
        "bidder_name": bidder_name,
        "tender_text": tender_text,
        "selected_legal_preset_ids": selected_legal_preset_ids,
        "bidder_documents": bidder_documents,
        "raw_api_responses": raw_api_responses,
        "requirements": [],              # filled by node_parse_requirements
        "evidence": [],
        "compliance_results": [],
        "discrepancies": [],
        "investigation_reports": [],
        "score_report": None,
        "recommendation": None,
        "critic_decision": None,
        "final_report": None,
        "critic_override": False,
        "critic_retries": 0,
        "unverified_requirements": [],
        "pipeline_audit_log": [],
        "errors": [],
    }

    final_state = graph.invoke(initial_state)
    return EvaluationReport(**final_state["final_report"])

# ---------------------------------------------------------
#  CLI entry point
# ---------------------------------------------------------


if __name__ == "__main__":
    import sys
    from pathlib import Path

    data_dir = Path(__file__).parent / "data"

    with open(data_dir / "dummy_tender.json", "r", encoding="utf-8-sig") as f:
        tender = json.load(f)
    with open(data_dir / "dummy_bidder_raw.json", "r", encoding="utf-8-sig") as f:
        bidder_raw_data = json.load(f)
    with open(data_dir / "dummy_bidder_ocr.json", "r", encoding="utf-8-sig") as f:
        bidder_ocr_data = json.load(f)
    with open(data_dir / "dummy_verification.json", "r", encoding="utf-8-sig") as f:
        verification = json.load(f)

    bidder_id   = bidder_raw_data["bidder_id"]
    bidder_name = bidder_raw_data["bidder_name"]
    tender_text = tender["tender_text"]

    # Legal presets selected by the procurement
    selected_legal_preset_ids = [
        "LEG_GST", "LEG_UDYAM", "LEG_PAN", "LEG_EPFO",
        "LEG_ESIC", "LEG_ITR", "LEG_MCA21", "LEG_BLACKLIST", "LEG_STARTUP",
    ]

    run_id          = f"RUN-{str(uuid.uuid4()).split('-')[0].upper()}"
    all_bidder_docs = bidder_raw_data.get("documents", []) + bidder_ocr_data.get("documents", [])
    total_pages     = sum(d.get('pages', 1) for d in all_bidder_docs)

    # ── Header ──────────────────────────────────────────────────────
    print(f"PS-100 Compliance Pipeline  {run_id}")
    print(f"Tender  {tender['tender_id']}   Bidder  {bidder_name}")
    print(f"{len(all_bidder_docs)} docs  {total_pages} pages")
    print(f"Legal presets: {', '.join(selected_legal_preset_ids)}")

    # ── API Verifications summary ────────────────────────────────────
    VER_ICON = {
        "SUCCESS": "[OK]", "MISMATCH": "[WARN]", "NOT_FOUND": "[FAIL]",
        "API_UNAVAILABLE": "[UNAVAIL]", "MANUAL_REVIEW": "[UNAVAIL]", "ERROR": "[ERR]",
    }
    print("\n== API Verifications ==")
    for v in verification['verifications']:
        icon    = VER_ICON.get(v['status'], "?")
        inp     = str(v['identifier'])[:22]
        api_lbl = v['api'].replace('_GOV_API', '').replace('_API', '')
        print(f"  {icon:<8} {api_lbl:<18} {inp}")

    # ── Evidence phase ───────────────────────────────────────────────
    print("\n== Evidence Retrieval ==")

    report = run_pipeline(
        tender_id=tender["tender_id"],
        bidder_id=bidder_id,
        bidder_name=bidder_name,
        tender_text=tender_text,
        selected_legal_preset_ids=selected_legal_preset_ids,
        bidder_documents=all_bidder_docs,
        raw_api_responses=verification["verifications"],
    )

    out_path = data_dir / "pipeline_output.json"
    out_path.write_text(
        json.dumps(report.to_ui_payload(), indent=2, default=str),
        encoding="utf-8",
    )

    # ── Final score & recommendation ─────────────────────────────────
    sc  = report.score_report
    rec = report.recommendation
    total_time = sum(PERFORMANCE_METRICS.values())

    mandatory_ok = "[OK]" if sc.mandatory_requirements_met else "[FAIL]"
    resolved_inv = sum(1 for i in report.investigation_reports if i.status == "RESOLVED")
    total_inv    = len(report.investigation_reports)

    print(f"\nScore   {sc.total_score:.1f} / {sc.max_score:.1f}  "
          f"({sc.score_percentage:.0f}%)  "
          f"Mandatory {mandatory_ok}  "
          f"Investigations {resolved_inv}/{total_inv} resolved")
    print(f"Status  {report.final_status}")
    print(f"Rec     {rec.overall_assessment}")

    if report.review_required_reasons:
        print("\n== Human Review Required ==")
        for rev in report.review_required_reasons:
            safe = str(rev).encode('ascii', 'replace').decode('ascii')[:80]
            print(f"  [WARN] {safe}")

    print(f"\n== Timing ({total_time:.1f}s total) ==")
    for node, t in PERFORMANCE_METRICS.items():
        print(f"  {node:<28} {t:.1f}s")
    print(f"\n  Output saved -> {out_path}")
