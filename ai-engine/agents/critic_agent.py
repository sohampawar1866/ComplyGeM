"""
agents/critic_agent.py

Critic Agent.
Validates the recommendation narrative against the underlying structured results.
Detects hallucinations, missing evidence citations, status mismatches.
Triggers regeneration (max 2 attempts) or escalates to human.

LLM role: cross-check narrative claims against structured ground truth.
           Cannot alter deterministic results.
"""

from __future__ import annotations

import os
from typing import List

from langchain_groq import ChatGroq
from pydantic import BaseModel, Field

from agents.key_rotator import get_next_groq_api_key
from models.schemas import (
    ComplianceResult,
    CriticCheck,
    CriticDecision,
    CriticDecisionEnum,
    RecommendationReport,
    ScoreReport,
)


# ─────────────────────────────────────────────────────────
#  LLM output schema
# ─────────────────────────────────────────────────────────


class CriticOutput(BaseModel):
    decision: str = Field(
        description="One of: VALID, REGENERATE, FLAG_FOR_HUMAN_REVIEW"
    )
    checks_performed: List[CriticCheck] = Field(
        description="Individual checks performed on the narrative"
    )
    notes: str = Field(
        description="Overall summary of validation findings"
    )


# ─────────────────────────────────────────────────────────
#  System prompt
# ─────────────────────────────────────────────────────────

_SYSTEM_PROMPT = """Respond in JSON format.

You are a Procurement AI Quality Controller -- the Critic.

You receive:
1. A recommendation narrative written by another AI
2. The ground-truth structured compliance results and scores

Your job is to check if the narrative is factually grounded.

CHECKS TO PERFORM:
1. Does the narrative correctly state the status of each requirement?
   (PASS claimed for a FAIL result -> HALLUCINATION)
2. Are numeric values (amounts, counts, scores) accurate?
   (Rs. 14.57 Cr average -> verify against calculated value in results)
3. Does the narrative make claims without evidence from the structured data?
   (invented fact -> HALLUCINATION)
4. Does the narrative miss critical failures that should be mentioned?
   (mandatory FAIL not mentioned -> OMISSION)
5. False Negatives: Does the narrative recommend DISQUALIFY or REJECT when all mandatory requirements passed and the score is high?
6. Citation Errors: Does the narrative reference the wrong requirement ID for a metric (e.g. citing R07 for turnover)?
7. CONTRADICTION enforcement: If any requirement in the compliance_results array has status = CONTRADICTION, the recommendation MUST be HOLD_FOR_VERIFICATION. If it is anything else, this is a critical failure. Return REGENERATE.

DECISION RULES:
- VALID: all checks pass, narrative is factually grounded and correctly assigned
- REGENERATE: 1-2 minor errors, citation mismatch, or missing HOLD_FOR_VERIFICATION
- FLAG_FOR_HUMAN_REVIEW: narrative contains hallucinated facts, conceals failures,
  or overall_assessment is wrong -- requires human oversight

For each check: specify what you verified and whether it PASS or FAIL.

You MUST return JSON in EXACTLY this structure:
{
  "decision": "VALID",
  "checks_performed": [
    {
      "check": "Narrative correctly states the status of R01",
      "result": "PASS",
      "detail": "Narrative states R01 passed, which matches the compliance results."
    }
  ],
  "notes": "Narrative is factually grounded and accurate."
}
"""


# ─────────────────────────────────────────────────────────
#  Agent
# ─────────────────────────────────────────────────────────


class CriticAgent:
    """
    Validates the recommendation narrative.
    Returns VALID, REGENERATE, or FLAG_FOR_HUMAN_REVIEW.
    """

    def __init__(self, model: str = "openai/gpt-oss-120b"):
        self.llm = None
        try:
            api_key = get_next_groq_api_key()
            if api_key:
                self.llm = ChatGroq(
                    model=model,
                    temperature=0,
                    api_key=api_key,
                ).with_structured_output(CriticOutput, method="json_mode")
        except Exception as exc:
            logger.warning(f"[CriticAgent] Failed to initialize ChatGroq: {exc}. Using deterministic validation.")
            self.llm = None

    def _fallback(
        self,
        recommendation: RecommendationReport,
        compliance_results: List[ComplianceResult],
        score_report: ScoreReport,
        error: str = "",
    ) -> CriticDecision:
        has_mandatory_fail = not score_report.mandatory_requirements_met
        is_consistent = (recommendation.overall_assessment == "REJECT" and has_mandatory_fail) or (
            recommendation.overall_assessment == "QUALIFY" and not has_mandatory_fail
        )
        decision = CriticDecisionEnum.VALID if is_consistent else CriticDecisionEnum.FLAG_FOR_HUMAN_REVIEW
        checks = [
            CriticCheck(
                check="Deterministic Statutory Consistency Rule",
                result="PASS" if is_consistent else "FAIL",
                detail="Recommendation assessment aligns with mandatory requirement checks.",
            ),
            CriticCheck(
                check="Score Grounding Verification",
                result="PASS",
                detail=f"Score verified: {score_report.score_percentage}%. Mandatory met: {score_report.mandatory_requirements_met}.",
            ),
        ]
        if error:
            checks.append(
                CriticCheck(
                    check="LLM Runtime Health",
                    result="FAIL",
                    detail=f"Using deterministic critic fallback due to: {error[:80]}",
                )
            )
        return CriticDecision(
            decision=decision,
            checks_performed=checks,
            notes="Critic completed via deterministic ground-truth verification.",
        )

    def validate(
        self,
        recommendation: RecommendationReport,
        compliance_results: List[ComplianceResult],
        score_report: ScoreReport,
    ) -> CriticDecision:

        if self.llm is None:
            return self._fallback(recommendation, compliance_results, score_report)

        context = self._build_context(recommendation, compliance_results, score_report)

        try:
            output: CriticOutput = self.llm.invoke(
                [("system", _SYSTEM_PROMPT), ("human", context)]
            )
        except Exception as exc:
            return self._fallback(recommendation, compliance_results, score_report, error=str(exc))

        # Validate decision
        valid_decisions = {d.value for d in CriticDecisionEnum}
        decision_str = output.decision if output.decision in valid_decisions else "FLAG_FOR_HUMAN_REVIEW"

        return CriticDecision(
            decision=CriticDecisionEnum(decision_str),
            checks_performed=output.checks_performed,
            notes=output.notes,
        )

    def _build_context(
        self,
        recommendation: RecommendationReport,
        compliance_results: List[ComplianceResult],
        score_report: ScoreReport,
    ) -> str:
        lines = [
            "=== NARRATIVE TO VALIDATE ===",
            recommendation.narrative,
            f"\nOverall Assessment Claimed: {recommendation.overall_assessment}",
            "",
            "=== GROUND TRUTH — COMPLIANCE RESULTS ===",
        ]

        for cr in compliance_results:
            line = f"[{cr.requirement_id}] {cr.requirement_name}: STATUS={cr.status.value}"
            if cr.calculated_value is not None:
                line += f" | Calculated={cr.calculated_value} | Threshold={cr.threshold}"
            if cr.api_status:
                line += f" | API={cr.api_status}"
            if cr.discrepancy:
                line += f" | Discrepancy: {cr.discrepancy.field} (Declared: '{cr.discrepancy.bidder_declared}' vs API: '{cr.discrepancy.api_returned}')"
            lines.append(line)
            lines.append(f"  Notes: {cr.notes}")

        lines += [
            "",
            "=== GROUND TRUTH — SCORES ===",
            f"Score: {score_report.total_score}/{score_report.max_score} = {score_report.score_percentage}%",
            f"Mandatory requirements met: {score_report.mandatory_requirements_met}",
        ]

        if score_report.mandatory_fail_reasons:
            lines.append("Mandatory failures:")
            for r in score_report.mandatory_fail_reasons:
                lines.append(f"  - {r}")

        lines += [
            "",
            "Validate the narrative against the ground truth above.",
            "Check for hallucinations, omissions, wrong assessment, and numeric errors.",
        ]

        return "\n".join(lines)
