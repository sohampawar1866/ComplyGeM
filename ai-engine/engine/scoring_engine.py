"""
engine/scoring_engine.py

Deterministic scoring engine.
Applies tender-defined weights to compliance results.
No LLM. Pure arithmetic.
"""

from __future__ import annotations

from typing import Dict, List

from models.schemas import (
    ComplianceResult,
    ComplianceStatus,
    Requirement,
    ScoreBreakdown,
    ScoreReport,
)


# Score multipliers per status
_STATUS_MULTIPLIERS: Dict[ComplianceStatus, float] = {
    ComplianceStatus.PASS: 1.0,
    ComplianceStatus.PARTIAL: 0.5,         # partial credit
    ComplianceStatus.FAIL: 0.0,
    ComplianceStatus.CONTRADICTION: 0.0,
    ComplianceStatus.INSUFFICIENT_EVIDENCE: 0.0,  # flagged, not scored
    ComplianceStatus.VERIFICATION_UNAVAILABLE: 0.5,  # partial pending manual
    ComplianceStatus.NOT_APPLICABLE: 0.0,  # weight not counted in max
    ComplianceStatus.ERROR: 0.0,
}

# Statuses that mean a mandatory requirement has failed
_MANDATORY_FAIL_STATUSES = {
    ComplianceStatus.FAIL,
    ComplianceStatus.CONTRADICTION,
    ComplianceStatus.PARTIAL,
    ComplianceStatus.INSUFFICIENT_EVIDENCE,
}


class ScoringEngine:
    """
    Deterministic scoring — no LLM.
    """

    def score(
        self,
        requirements: List[Requirement],
        compliance_results: List[ComplianceResult],
    ) -> ScoreReport:
        req_map: Dict[str, Requirement] = {r.requirement_id: r for r in requirements}
        result_map: Dict[str, ComplianceResult] = {
            cr.requirement_id: cr for cr in compliance_results
        }

        breakdown: List[ScoreBreakdown] = []
        total_score = 0.0
        max_score = 0.0
        mandatory_fail_reasons: List[str] = []

        for req_id, req in req_map.items():
            cr = result_map.get(req_id)
            if cr is None:
                # Requirement was not evaluated — treat as error
                breakdown.append(
                    ScoreBreakdown(
                        requirement_id=req_id,
                        weight=req.weight,
                        score=0.0,
                        status=ComplianceStatus.ERROR,
                        reason="No compliance result found for this requirement.",
                    )
                )
                if req.mandatory:
                    mandatory_fail_reasons.append(
                        f"{req_id}: No compliance result (evaluation error)"
                    )
                continue

            status = cr.status

            # NOT_APPLICABLE requirements don't contribute to max
            if status == ComplianceStatus.NOT_APPLICABLE:
                breakdown.append(
                    ScoreBreakdown(
                        requirement_id=req_id,
                        weight=req.weight,
                        score=0.0,
                        status=status,
                        reason="Requirement not applicable to this bidder.",
                    )
                )
                continue

            # VERIFICATION_UNAVAILABLE requirements don't contribute to max
            if status == ComplianceStatus.VERIFICATION_UNAVAILABLE:
                breakdown.append(
                    ScoreBreakdown(
                        requirement_id=req_id,
                        weight=req.weight,
                        score=0.0,
                        status=status,
                        reason="Excluded from scoring — pending manual verification.",
                    )
                )
                continue

            multiplier = _STATUS_MULTIPLIERS.get(status, 0.0)
            earned = req.weight * multiplier
            max_score += req.weight
            total_score += earned

            reason = _build_reason(req, cr, multiplier)
            breakdown.append(
                ScoreBreakdown(
                    requirement_id=req_id,
                    weight=req.weight,
                    score=round(earned, 2),
                    status=status,
                    reason=reason,
                )
            )

            if req.mandatory and status in _MANDATORY_FAIL_STATUSES:
                mandatory_fail_reasons.append(
                    f"{req_id} ({req.name}): {status.value} — {cr.notes}"
                )

        score_pct = round((total_score / max_score * 100) if max_score > 0 else 0.0, 2)

        return ScoreReport(
            total_score=round(total_score, 2),
            max_score=round(max_score, 2),
            score_percentage=score_pct,
            breakdown=breakdown,
            mandatory_requirements_met=len(mandatory_fail_reasons) == 0,
            mandatory_fail_reasons=mandatory_fail_reasons,
        )


def _build_reason(req: Requirement, cr: ComplianceResult, multiplier: float) -> str:
    status = cr.status
    if status == ComplianceStatus.PASS:
        return f"Full score — {cr.notes}"
    if status == ComplianceStatus.PARTIAL:
        return f"Half score — partial compliance. {cr.notes}"
    if status == ComplianceStatus.FAIL:
        return f"Zero score — requirement not met. {cr.notes}"
    if status == ComplianceStatus.CONTRADICTION:
        return f"Zero score — contradictory evidence or verification mismatch. {cr.notes}"
    if status == ComplianceStatus.INSUFFICIENT_EVIDENCE:
        return f"Zero score — insufficient evidence. {cr.notes}"
    if status == ComplianceStatus.VERIFICATION_UNAVAILABLE:
        return f"Partial score ({int(multiplier * 100)}%) — verification pending. {cr.notes}"
    return cr.notes
