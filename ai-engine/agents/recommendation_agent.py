"""
agents/recommendation_agent.py

Recommendation Generator.
Translates structured compliance results into a readable evaluation summary.

LLM role: explain structured facts in plain English for the evaluator.
           Must NOT invent facts. All claims must trace to structured results.
"""

from __future__ import annotations

import os
import uuid
from typing import List, Optional

from langchain_groq import ChatGroq
from pydantic import BaseModel, Field

from agents.key_rotator import get_next_groq_api_key
from models.schemas import (
    ComplianceResult,
    ComplianceStatus,
    InvestigationReport,
    RecommendationFlag,
    RecommendationReport,
    Requirement,
    ScoreReport,
)


# ─────────────────────────────────────────────────────────
#  LLM output schema
# ─────────────────────────────────────────────────────────


class RecommendationOutput(BaseModel):
    narrative: str = Field(
        description=(
            "A clear, professional, factual executive evaluation summary for human procurement officials. "
            "Organized into 4 logical paragraphs with human-readable requirement titles and semantic IDs. Do not invent facts."
        )
    )


# ─────────────────────────────────────────────────────────
#  System prompt
# ─────────────────────────────────────────────────────────

_SYSTEM_PROMPT = """Respond in JSON format.

You are a Senior Public Procurement Evaluation Officer and Memorandum Writer.

You receive structured compliance results, scores, and investigation reports.
Your job is to produce a polished, professional, and authoritative Executive Evaluation Summary for the Procurement Committee.

NARRATIVE STYLE GUIDELINES:
- Write in clear, formal executive English suitable for high-ranking government officials.
- Always use proper, human-readable requirement titles alongside semantic IDs in parentheses (e.g., "Valid GST Registration (LEG_GST)", "Udyam MSME Registration (LEG_UDYAM)", "Financial Turnover (FIN_TURNOVER)").
- Avoid robotic or telegraphic shorthand. Do not write raw concatenated codes like "LEG_GST CONTRADICTION - GSTIN mismatch". Write full, professional sentences.
- Structure the narrative into 4 distinct, cohesive paragraphs:
  1. Overview & Verdict: State the bidder name, overall verdict (HOLD FOR VERIFICATION if any contradiction), total score achieved vs maximum (with percentage), and whether the minimum qualifying threshold (60.0%) was met.
  2. Verified Statutory Credentials: Note all credentials that passed cleanly with verified portal status (e.g., PAN, EPFO, Blacklist screening).
  3. Critical Contradictions & Portal Mismatches: Specifically detail any discrepancies between bidder-submitted documents and central government registries (e.g. GSTIN mismatch, unverified ITR filings, company name variation).
  4. Technical Shortfalls & Committee Recommendations: Detail incomplete criteria (turnover, qualifying project counts) and give clear, actionable instructions for the procurement committee.

You MUST return JSON in EXACTLY this structure:
{
  "narrative": "Executive Evaluation Summary:\\nBidder: ... | Tender: ...\\nOverall Verdict: ... | Score: ...\\n\\n..."
}
"""



# ─────────────────────────────────────────────────────────
#  Agent
# ─────────────────────────────────────────────────────────


class RecommendationAgent:
    """
    Generates a human-readable evaluation narrative grounded in structured data.
    """

    def __init__(self, model: str = None):
        if not model:
            model = os.environ.get("GROQ_MODEL", "openai/gpt-oss-20b")
        self.model = model

    def _get_llm(self):
        return ChatGroq(
            model=self.model,
            temperature=0,
            max_tokens=4096,
            max_retries=1,
            timeout=30.0,
            api_key=get_next_groq_api_key(),
        ).with_structured_output(RecommendationOutput, method="json_mode")

    def generate(
        self,
        bidder_name: str,
        tender_id: str,
        compliance_results: List[ComplianceResult],
        investigation_reports: List[InvestigationReport],
        score_report: ScoreReport,
        requirements: Optional[List[Requirement]] = None,
    ) -> RecommendationReport:

        mandatory_ids = (
            {r.requirement_id for r in requirements if r.mandatory}
            if requirements
            else {
                "LEG_GST", "LEG_PAN", "LEG_EPFO", "LEG_ESIC", "LEG_ITR",
                "LEG_MCA21", "LEG_BLACKLIST", "FIN_TURNOVER", "EXP_SIMILAR_PROJ", "TEC_ISO9001"
            }
        )

        def _is_mandatory(req_id: str) -> bool:
            return req_id in mandatory_ids

        # 1. Deterministically compute overall assessment
        has_contradictions = any(cr.status == ComplianceStatus.CONTRADICTION for cr in compliance_results)
        if has_contradictions:
            assessment = "HOLD_FOR_VERIFICATION"
        elif score_report and score_report.mandatory_requirements_met and score_report.score_percentage >= 60.0:
            assessment = "RECOMMEND_AWARD"
        elif score_report and score_report.score_percentage < 50.0 and any(_is_mandatory(cr.requirement_id) and cr.status == ComplianceStatus.FAIL for cr in compliance_results):
            assessment = "RECOMMEND_REJECT"
        else:
            assessment = "REFER_TO_EVALUATOR"

        # 2. Deterministically build structured flags
        flags: List[RecommendationFlag] = []
        for cr in compliance_results:
            if _is_mandatory(cr.requirement_id) and cr.status in (
                ComplianceStatus.FAIL,
                ComplianceStatus.CONTRADICTION,
                ComplianceStatus.INSUFFICIENT_EVIDENCE,
            ):
                flags.append(RecommendationFlag(
                    flag="MANDATORY_FAIL",
                    requirement_id=cr.requirement_id,
                    detail=f"{cr.requirement_name} ({cr.requirement_id}) is a mandatory requirement but has a {cr.status.value} status.",
                ))
            elif cr.status == ComplianceStatus.CONTRADICTION:
                inv = next((i for i in investigation_reports if i.requirement_id == cr.requirement_id), None)
                if not inv or inv.status != "RESOLVED":
                    flags.append(RecommendationFlag(
                        flag="UNRESOLVED_CONTRADICTION",
                        requirement_id=cr.requirement_id,
                        detail=f"Discrepancy for {cr.requirement_name} ({cr.requirement_id}) remains unresolved.",
                    ))
            elif cr.status == ComplianceStatus.VERIFICATION_UNAVAILABLE:
                flags.append(RecommendationFlag(
                    flag="MANUAL_VERIFICATION_NEEDED",
                    requirement_id=cr.requirement_id,
                    detail=f"Verification unavailable for {cr.requirement_name} ({cr.requirement_id}).",
                ))

        for inv in investigation_reports:
            if inv.status == "ESCALATE":
                flags.append(RecommendationFlag(
                    flag="INVESTIGATION_ESCALATED",
                    requirement_id=inv.requirement_id,
                    detail=f"Investigation for {inv.requirement_id} ({inv.field_in_question}) escalated for human review.",
                ))

        if score_report and score_report.score_percentage < 60.0:
            flags.append(RecommendationFlag(
                flag="SCORE_BELOW_THRESHOLD",
                requirement_id="OVERALL",
                detail=f"Total score {score_report.score_percentage:.1f}% is below minimum qualifying threshold (60.0%).",
            ))

        # 3. Generate Executive Narrative via LLM
        context = self._build_context(
            bidder_name, tender_id, compliance_results, investigation_reports, score_report
        )

        output: Optional[RecommendationOutput] = None
        for attempt in range(4):
            try:
                llm_inst = self._get_llm()
                output = llm_inst.invoke(
                    [("system", _SYSTEM_PROMPT), ("human", context)]
                )
                break
            except Exception as exc:
                if "429" in str(exc) or "rate_limit" in str(exc).lower():
                    import time
                    wait_sec = (attempt + 1) * 2.0
                    print(f"[RecommendationAgent] Rate limit reached, retrying in {wait_sec:.1f}s...")
                    time.sleep(wait_sec)
                else:
                    output = RecommendationOutput(
                        narrative=f"Recommendation narrative generation failed: {exc}. Manual review required."
                    )
                    break

        if output is None:
            output = RecommendationOutput(
                narrative="Recommendation narrative generation timed out or failed due to rate limits. Manual review required."
            )

        return RecommendationReport(
            recommendation_id=f"REC-{uuid.uuid4().hex[:8].upper()}",
            generated_by="RecommendationLLM",
            narrative=output.narrative,
            structured_flags=flags,
            overall_assessment=assessment,
        )

    def _build_context(
        self,
        bidder_name: str,
        tender_id: str,
        compliance_results: List[ComplianceResult],
        investigation_reports: List[InvestigationReport],
        score_report: ScoreReport,
    ) -> str:
        passed_reqs = [f"{cr.requirement_name} ({cr.requirement_id})" for cr in compliance_results if cr.status.value == "PASS"]
        issue_reqs  = [cr for cr in compliance_results if cr.status.value != "PASS"]

        lines = [
            f"BIDDER: {bidder_name}",
            f"TENDER: {tender_id}",
            f"PASSED REQUIREMENTS ({len(passed_reqs)}): {', '.join(passed_reqs)}",
            "",
            "=== REQUIREMENTS WITH ISSUES / ATTENTION NEEDED ===",
        ]

        for cr in issue_reqs:
            lines.append(f"[{cr.requirement_id}] {cr.requirement_name}: {cr.status.value}")
            if cr.calculated_value is not None:
                lines.append(f"  Calculated: {cr.calculated_value} vs Threshold: {cr.threshold}")
            if cr.discrepancy:
                lines.append(
                    f"  Discrepancy: {cr.discrepancy.field} — declared '{cr.discrepancy.bidder_declared}' vs API '{cr.discrepancy.api_returned}'"
                )
            if cr.notes:
                lines.append(f"  Notes: {cr.notes}")
            lines.append("")

        lines += ["=== SCORE SUMMARY ==="]
        lines.append(f"Total Score: {score_report.total_score}/{score_report.max_score} ({score_report.score_percentage:.1f}%)")
        lines.append(f"Mandatory requirements met: {score_report.mandatory_requirements_met}")
        if score_report.mandatory_fail_reasons:
            lines.append("Mandatory failures:")
            for r in score_report.mandatory_fail_reasons:
                lines.append(f"  - {r}")
        lines.append("")

        if investigation_reports:
            lines.append("=== INVESTIGATION REPORTS ===")
            for inv in investigation_reports:
                lines.append(f"[{inv.requirement_id}] Status: {inv.status}")
                lines.append(f"  Findings: {inv.findings}")
                lines.append(f"  Recommendation: {inv.human_recommendation}")
                lines.append(f"  Escalate to human: {inv.escalate_to_human}")
                lines.append("")

        lines.append("Generate the evaluation summary narrative and overall assessment.")
        return "\n".join(lines)
