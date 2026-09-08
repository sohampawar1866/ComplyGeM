"""
tests/test_compliance_engine.py

Unit tests for the deterministic compliance engine.
No LLM calls — fully offline.
"""

import pytest
from datetime import date

from engine.compliance_engine import ComplianceEngine
from models.schemas import (
    BoundingBox,
    ComplianceStatus,
    Evidence,
    Requirement,
    RequirementConditions,
    RawAPIResponse,
    APIResponseStatus,
    VerificationDiscrepancy,
)


# ─────────────────────────────────────────────────────────
#  Fixtures
# ─────────────────────────────────────────────────────────


def make_requirement(
    req_id: str = "R01",
    name: str = "Test Requirement",
    category: str = "financial",
    mandatory: bool = True,
    weight: float = 25.0,
    conditions: dict = None,
    required_documents: list = None,
    required_fields: list = None,
) -> Requirement:
    conditions = conditions or {
        "rule": "average >= 100000000",
        "threshold": 100000000.0,
        "operator": ">=",
        "period": "last_3_financial_years",
        "unit": "INR",
    }
    return Requirement(
        requirement_id=req_id,
        name=name,
        category=category,
        mandatory=mandatory,
        weight=weight,
        required_documents=required_documents or [],
        required_fields=required_fields or [],
        conditions=RequirementConditions(**conditions),
        description="Test requirement",
    )


def make_evidence(
    evidence_id: str,
    requirement_id: str,
    document_id: str = "DOC-001",
    extracted_field: str = "turnover_fy2023",
    extracted_value=124000000,
    confidence: float = 0.97,
) -> Evidence:
    return Evidence(
        evidence_id=evidence_id,
        requirement_id=requirement_id,
        document_id=document_id,
        chunk_id=f"{document_id}-CH-01",
        page=5,
        extracted_field=extracted_field,
        extracted_value=extracted_value,
        raw_text=f"Revenue: {extracted_value}",
        source_sentence=f"Revenue: {extracted_value}",
        pipeline_confidence=confidence,
        ocr_confidence=None,
        hallucination_detected=False,
        bounding_box=None,
    )


def make_verification(
    ver_id: str,
    ver_type: str = "gst_verification",
    status: APIResponseStatus = APIResponseStatus.SUCCESS,
    notes: str = "",
    api_response: dict = None,
) -> RawAPIResponse:
    return RawAPIResponse(
        verification_id=ver_id,
        type=ver_type,
        api="TEST_API",
        identifier="TEST123",
        status=status,
        api_response=api_response or {},
        notes=notes,
    )


engine = ComplianceEngine()


# ─────────────────────────────────────────────────────────
#  Financial Tests
# ─────────────────────────────────────────────────────────


class TestFinancialRequirement:

    def test_pass_when_average_above_threshold(self):
        req = make_requirement("R01", category="financial", conditions={
            "rule": "average >= 100000000",
            "threshold": 100000000.0,
            "operator": ">=",
        })
        evidence = [
            make_evidence("EV-1", "R01", extracted_field="turnover_fy2023", extracted_value=120000000),
            make_evidence("EV-2", "R01", extracted_field="turnover_fy2024", extracted_value=140000000),
            make_evidence("EV-3", "R01", extracted_field="turnover_fy2025", extracted_value=160000000),
        ]
        results = engine.evaluate([req], evidence, [])
        assert results[0].status == ComplianceStatus.PASS
        assert results[0].calculated_value == pytest.approx(140000000.0, rel=1e-3)

    def test_fail_when_average_below_threshold(self):
        req = make_requirement("R01", category="financial", conditions={
            "rule": "average >= 100000000",
            "threshold": 100000000.0,
            "operator": ">=",
        })
        evidence = [
            make_evidence("EV-1", "R01", extracted_field="turnover_fy2023", extracted_value=50000000),
            make_evidence("EV-2", "R01", extracted_field="turnover_fy2024", extracted_value=60000000),
            make_evidence("EV-3", "R01", extracted_field="turnover_fy2025", extracted_value=70000000),
        ]
        results = engine.evaluate([req], evidence, [])
        assert results[0].status == ComplianceStatus.FAIL
        assert results[0].calculated_value < 100000000

    def test_exactly_at_threshold_passes(self):
        req = make_requirement("R01", category="financial", conditions={
            "rule": "average >= 100000000",
            "threshold": 100000000.0,
            "operator": ">=",
        })
        evidence = [
            make_evidence("EV-1", "R01", extracted_field="fy1", extracted_value=100000000),
        ]
        results = engine.evaluate([req], evidence, [])
        assert results[0].status == ComplianceStatus.PASS

    def test_insufficient_evidence_when_no_evidence(self):
        req = make_requirement("R01", category="financial")
        results = engine.evaluate([req], [], [])
        assert results[0].status == ComplianceStatus.INSUFFICIENT_EVIDENCE

    def test_dummy_data_scenario(self):
        """Replicates the dummy_bidder turnover scenario — expect PASS."""
        req = make_requirement("R01", category="financial", conditions={
            "rule": "average >= 100000000",
            "threshold": 100000000.0,
            "operator": ">=",
        })
        evidence = [
            make_evidence("EV-1", "R01", extracted_field="turnover_fy2023", extracted_value=124000000),
            make_evidence("EV-2", "R01", extracted_field="turnover_fy2024", extracted_value=148000000),
            make_evidence("EV-3", "R01", extracted_field="turnover_fy2025", extracted_value=165000000),
        ]
        results = engine.evaluate([req], evidence, [])
        assert results[0].status == ComplianceStatus.PASS
        # (124 + 148 + 165) / 3 = 145.67M
        assert results[0].calculated_value == pytest.approx(145666666.67, rel=1e-3)


# ─────────────────────────────────────────────────────────
#  Experience Tests
# ─────────────────────────────────────────────────────────


class TestExperienceRequirement:

    def _make_exp_req(self, min_projects=3, min_value=20000000, period_years=5):
        return make_requirement(
            "R02",
            name="Experience",
            category="experience",
            conditions={
                "rule": f"count >= {min_projects}",
                "minimum_projects": min_projects,
                "minimum_project_value": float(min_value),
                "period_years": period_years,
                "project_type": "infrastructure",
            },
        )

    def _project_ev(self, ev_id, value, years_ago=1, project_type="infrastructure"):
        completion = date.today().replace(year=date.today().year - years_ago)
        return make_evidence(
            ev_id,
            "R02",
            extracted_field="project",
            extracted_value={
                "project_name": f"Project {ev_id}",
                "client": "Test Client",
                "project_value": float(value),
                "start_date": str(completion.replace(year=completion.year - 1)),
                "completion_date": str(completion),
                "project_type": project_type,
            },
        )

    def test_pass_with_three_qualifying_projects(self):
        req = self._make_exp_req()
        evidence = [
            self._project_ev("EV-1", 25000000),
            self._project_ev("EV-2", 30000000),
            self._project_ev("EV-3", 22000000),
        ]
        results = engine.evaluate([req], evidence, [])
        assert results[0].status == ComplianceStatus.PASS
        assert results[0].calculated_value == 3

    def test_partial_when_one_project_below_value(self):
        """Replicates dummy data scenario — project 3 is ₹1.9 Cr < ₹2 Cr requirement."""
        req = self._make_exp_req(min_value=20000000)
        evidence = [
            self._project_ev("EV-1", 32000000),  # ₹3.2 Cr ✓
            self._project_ev("EV-2", 28500000),  # ₹2.85 Cr ✓
            self._project_ev("EV-3", 19000000),  # ₹1.9 Cr ✗
        ]
        results = engine.evaluate([req], evidence, [])
        assert results[0].status == ComplianceStatus.PARTIAL
        assert results[0].calculated_value == 2

    def test_fail_when_no_qualifying_projects(self):
        req = self._make_exp_req()
        evidence = [
            self._project_ev("EV-1", 10000000),  # too small
            self._project_ev("EV-2", 5000000),   # too small
        ]
        results = engine.evaluate([req], evidence, [])
        assert results[0].status in {ComplianceStatus.FAIL, ComplianceStatus.PARTIAL}
        assert results[0].calculated_value == 0

    def test_project_outside_period_excluded(self):
        req = self._make_exp_req(period_years=5)
        evidence = [
            self._project_ev("EV-1", 25000000, years_ago=6),  # outside 5-year window ✗
            self._project_ev("EV-2", 25000000, years_ago=1),  # within ✓
            self._project_ev("EV-3", 25000000, years_ago=2),  # within ✓
        ]
        results = engine.evaluate([req], evidence, [])
        assert results[0].calculated_value == 2
        assert results[0].status == ComplianceStatus.PARTIAL

    def test_insufficient_evidence_when_no_evidence(self):
        req = self._make_exp_req()
        results = engine.evaluate([req], [], [])
        assert results[0].status == ComplianceStatus.INSUFFICIENT_EVIDENCE


# ─────────────────────────────────────────────────────────
#  Legal Tests
# ─────────────────────────────────────────────────────────


class TestLegalRequirement:

    def _make_legal_req(self, req_id="R03", name="GST", verification="gst"):
        return make_requirement(
            req_id,
            name=name,
            category="legal",
            conditions={"rule": "gst_status == ACTIVE", "verification": verification},
        )

    def test_pass_when_verified(self):
        req = self._make_legal_req()
        ver = make_verification("VER-001", "gst_verification", APIResponseStatus.SUCCESS,
                                api_response={"gstin": "27AABCA1234R1Z5", "legal_name": "ABC Infrastructure Private Limited"})
        results = engine.evaluate([req], [], [ver])
        assert results[0].status == ComplianceStatus.PASS

    def test_contradiction_when_mismatch(self):
        """Replicates Udyam name mismatch scenario."""
        req = self._make_legal_req("R04", "Udyam", "udyam")
        # Evidence says one name, API says a different name -> engine should detect mismatch
        ev = make_evidence("EV-1", "R04", extracted_field="enterprise_name",
                           extracted_value="ABC Infrastructure Private Limited")
        ver = make_verification(
            "VER-002",
            "udyam_verification",
            APIResponseStatus.SUCCESS,
            api_response={"enterprise_name": "ABC Infra Pvt Ltd"},
        )
        results = engine.evaluate([req], [ev], [ver])
        assert results[0].status == ComplianceStatus.CONTRADICTION
        assert results[0].discrepancy is not None

    def test_verification_unavailable_for_api_down(self):
        req = self._make_legal_req()
        ver = make_verification("VER-001", "gst_verification", APIResponseStatus.API_UNAVAILABLE)
        results = engine.evaluate([req], [], [ver])
        # API_UNAVAILABLE must NEVER be treated as VERIFIED
        assert results[0].status == ComplianceStatus.VERIFICATION_UNAVAILABLE
        assert results[0].status != ComplianceStatus.PASS

    def test_fail_when_not_found(self):
        req = self._make_legal_req()
        ver = make_verification("VER-001", "gst_verification", APIResponseStatus.NOT_FOUND)
        results = engine.evaluate([req], [], [ver])
        assert results[0].status == ComplianceStatus.FAIL

    def test_verification_unavailable_when_manual_review(self):
        req = self._make_legal_req()
        ver = make_verification("VER-001", "gst_verification", APIResponseStatus.MANUAL_REVIEW)
        results = engine.evaluate([req], [], [ver])
        assert results[0].status == ComplianceStatus.VERIFICATION_UNAVAILABLE

    def test_unavailable_when_no_matching_verification(self):
        req = self._make_legal_req(verification="gst")
        # No matching verification for GST
        ver = make_verification("VER-001", "pan_verification", APIResponseStatus.SUCCESS)
        results = engine.evaluate([req], [], [ver])
        assert results[0].status == ComplianceStatus.VERIFICATION_UNAVAILABLE


# ─────────────────────────────────────────────────────────
#  Multi-requirement Tests
# ─────────────────────────────────────────────────────────


class TestMultipleRequirements:

    def test_each_requirement_evaluated_independently(self):
        reqs = [
            make_requirement("R01", category="financial", conditions={
                "rule": "average >= 100000000",
                "threshold": 100000000.0,
                "operator": ">=",
            }),
            make_requirement("R03", name="GST", category="legal", conditions={
                "rule": "gst_status == ACTIVE",
                "verification": "gst",
            }),
        ]
        evidence = [
            make_evidence("EV-1", "R01", extracted_field="fy1", extracted_value=150000000),
        ]
        ver_verified = make_verification("VER-001", "gst_verification", APIResponseStatus.SUCCESS,
                                         api_response={"gstin": "27AABCA1234R1Z5", "legal_name": "ABC Infrastructure Private Limited"})

        results = engine.evaluate(reqs, evidence, [ver_verified])
        result_map = {r.requirement_id: r for r in results}

        assert result_map["R01"].status == ComplianceStatus.PASS
        assert result_map["R03"].status == ComplianceStatus.PASS

    def test_error_status_on_bad_category(self):
        # Use model_construct to bypass Pydantic's Literal validation
        # so we can test how the compliance engine handles an unknown category.
        req = Requirement.model_construct(
            requirement_id="R99",
            name="Unknown Category Requirement",
            category="unknown_category",
            mandatory=True,
            weight=25.0,
            required_documents=[],
            required_fields=[],
            conditions=RequirementConditions(rule="test"),
            description="test",
        )
        results = engine.evaluate([req], [], [])
        assert results[0].status in {
            ComplianceStatus.ERROR,
            ComplianceStatus.NOT_APPLICABLE,
        }
