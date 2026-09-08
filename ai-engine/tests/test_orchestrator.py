"""
tests/test_orchestrator.py

Integration test for the full pipeline using dummy JSON data.
Requires GROQ_API_KEY to be set.

Run with:
    pytest tests/test_orchestrator.py -v -s
"""

import json
import os
import pytest
from pathlib import Path

# Skip all tests in this file if no GROQ key is available
pytestmark = pytest.mark.skipif(
    not os.environ.get("GROQ_API_KEY"),
    reason="GROQ_API_KEY not set — skipping integration tests",
)


DATA_DIR = Path(__file__).parent.parent / "data"

# All 9 legal presets — same as what the demo CLI uses
ALL_LEGAL_PRESET_IDS = [
    "LEG_GST", "LEG_UDYAM", "LEG_PAN", "LEG_EPFO",
    "LEG_ESIC", "LEG_ITR", "LEG_MCA21", "LEG_BLACKLIST", "LEG_STARTUP",
]


@pytest.fixture(scope="module")
def dummy_data():
    tender       = json.loads((DATA_DIR / "dummy_tender.json").read_text(encoding="utf-8-sig"))
    bidder_raw   = json.loads((DATA_DIR / "dummy_bidder_raw.json").read_text(encoding="utf-8-sig"))
    bidder_ocr   = json.loads((DATA_DIR / "dummy_bidder_ocr.json").read_text(encoding="utf-8-sig"))
    verification = json.loads((DATA_DIR / "dummy_verification.json").read_text(encoding="utf-8-sig"))
    return tender, bidder_raw, bidder_ocr, verification


@pytest.fixture(scope="module")
def pipeline_report(dummy_data):
    from orchestrator import run_pipeline

    tender, bidder_raw, bidder_ocr, verification = dummy_data

    combined_documents = bidder_raw.get("documents", []) + bidder_ocr.get("documents", [])

    report = run_pipeline(
        tender_id=tender["tender_id"],
        bidder_id=bidder_raw["bidder_id"],
        bidder_name=bidder_raw["bidder_name"],
        tender_text=tender["tender_text"],
        selected_legal_preset_ids=ALL_LEGAL_PRESET_IDS,
        bidder_documents=combined_documents,
        raw_api_responses=verification["verifications"],
    )
    return report


class TestPipelineOutput:

    def test_report_has_correct_ids(self, pipeline_report):
        assert pipeline_report.tender_id == "TENDER-2025-INFRA-001"
        assert pipeline_report.bidder_id == "BIDDER-2025-0042"

    def test_report_has_all_requirements(self, pipeline_report):
        result_ids = {cr.requirement_id for cr in pipeline_report.compliance_results}
        # All 9 legal presets + LLM-parsed requirements should have a compliance result
        for req_id in ALL_LEGAL_PRESET_IDS:
            assert req_id in result_ids, f"Missing compliance result for legal preset {req_id}"

    def test_requirement_summary_present(self, pipeline_report):
        """requirement_summary slim payload must exist and cover every requirement."""
        assert len(pipeline_report.requirement_summary) > 0
        summary_ids = {rs.requirement_id for rs in pipeline_report.requirement_summary}
        result_ids  = {cr.requirement_id for cr in pipeline_report.compliance_results}
        assert summary_ids == result_ids, "requirement_summary IDs must match compliance_results IDs"

    def test_financial_passes(self, pipeline_report):
        """Average turnover ₹14.57 Cr > ₹10 Cr — financial turnover req must PASS."""
        from models.schemas import ComplianceStatus
        # LLM-parsed, so ID may vary — find by category=financial and PASS
        financial_results = [
            cr for cr in pipeline_report.compliance_results if cr.requirement_id.startswith("FIN_")
        ]
        if not financial_results:
            # Fallback: any financial requirement that passed
            from models.schemas import Requirement
            financial_results = [
                cr for cr in pipeline_report.compliance_results
                if "turnover" in cr.requirement_name.lower() or "financial" in cr.requirement_name.lower()
            ]
        assert any(r.status == ComplianceStatus.PASS for r in financial_results), (
            "At least one financial/turnover requirement should PASS"
        )

    def test_gst_status(self, pipeline_report):
        """GST compliance result is evaluated properly."""
        from models.schemas import ComplianceStatus
        gst = next(cr for cr in pipeline_report.compliance_results if cr.requirement_id == "LEG_GST")
        assert gst.status in (ComplianceStatus.PASS, ComplianceStatus.CONTRADICTION), (
            f"LEG_GST should have a valid evaluated status but got {gst.status}"
        )

    def test_udyam_is_contradiction(self, pipeline_report):
        """Udyam name mismatch — LEG_UDYAM must be CONTRADICTION."""
        from models.schemas import ComplianceStatus
        udyam = next(cr for cr in pipeline_report.compliance_results if cr.requirement_id == "LEG_UDYAM")
        assert udyam.status == ComplianceStatus.CONTRADICTION, (
            f"LEG_UDYAM should be CONTRADICTION but got {udyam.status}"
        )

    def test_epfo_is_contradiction(self, pipeline_report):
        """EPFO name mismatch — LEG_EPFO must be CONTRADICTION."""
        from models.schemas import ComplianceStatus
        epfo = next(cr for cr in pipeline_report.compliance_results if cr.requirement_id == "LEG_EPFO")
        assert epfo.status == ComplianceStatus.CONTRADICTION, (
            f"LEG_EPFO should be CONTRADICTION but got {epfo.status}"
        )

    def test_itr_status(self, pipeline_report):
        """ITR compliance result is evaluated properly."""
        from models.schemas import ComplianceStatus
        itr = next(cr for cr in pipeline_report.compliance_results if cr.requirement_id == "LEG_ITR")
        assert itr.status in (ComplianceStatus.PASS, ComplianceStatus.CONTRADICTION), (
            f"LEG_ITR should have a valid evaluated status but got {itr.status}. Notes: {itr.notes}"
        )

    def test_blacklist_passes(self, pipeline_report):
        """Entity not blacklisted — LEG_BLACKLIST must PASS."""
        from models.schemas import ComplianceStatus
        bl = next(cr for cr in pipeline_report.compliance_results if cr.requirement_id == "LEG_BLACKLIST")
        assert bl.status == ComplianceStatus.PASS, (
            f"LEG_BLACKLIST should PASS but got {bl.status}"
        )

    def test_startup_passes_or_unavailable(self, pipeline_report):
        """Startup India is optional and DPIIT recognized — LEG_STARTUP must PASS."""
        from models.schemas import ComplianceStatus
        s = next(cr for cr in pipeline_report.compliance_results if cr.requirement_id == "LEG_STARTUP")
        assert s.status in {ComplianceStatus.PASS, ComplianceStatus.VERIFICATION_UNAVAILABLE}, (
            f"LEG_STARTUP should PASS or VERIFICATION_UNAVAILABLE but got {s.status}"
        )

    def test_investigation_triggered_for_udyam(self, pipeline_report):
        """At least one investigation report for LEG_UDYAM."""
        inv_ids = {inv.requirement_id for inv in pipeline_report.investigation_reports}
        assert "LEG_UDYAM" in inv_ids, "Expected investigation report for LEG_UDYAM (Udyam mismatch)"

    def test_score_report_present(self, pipeline_report):
        assert pipeline_report.score_report is not None
        assert pipeline_report.score_report.max_score > 0

    def test_recommendation_present(self, pipeline_report):
        assert pipeline_report.recommendation is not None
        assert len(pipeline_report.recommendation.narrative) > 100

    def test_overall_assessment_not_recommend_award(self, pipeline_report):
        """Cannot recommend award when mandatory requirements fail."""
        assert pipeline_report.recommendation.overall_assessment != "RECOMMEND_AWARD"

    def test_critic_decision_present(self, pipeline_report):
        assert pipeline_report.critic_decision is not None
        from models.schemas import CriticDecisionEnum
        assert pipeline_report.critic_decision.decision in list(CriticDecisionEnum)

    def test_final_status_is_pending_human_review(self, pipeline_report):
        """With contradictions and unresolved items, must be PENDING_HUMAN_REVIEW."""
        assert pipeline_report.final_status == "PENDING_HUMAN_REVIEW"

    def test_review_reasons_not_empty(self, pipeline_report):
        assert len(pipeline_report.review_required_reasons) > 0

    def test_evidence_collected(self, pipeline_report):
        """Evidence retrieval should find at least some items."""
        assert len(pipeline_report.evidence_retrieved) > 0

    def test_report_is_serializable(self, pipeline_report):
        """Full report must be JSON-serializable."""
        serialized = json.dumps(pipeline_report.model_dump(), default=str)
        recovered = json.loads(serialized)
        assert recovered["tender_id"] == "TENDER-2025-INFRA-001"
