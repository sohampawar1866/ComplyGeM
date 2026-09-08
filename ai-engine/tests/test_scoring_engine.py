"""
tests/test_scoring_engine.py

Unit tests for the deterministic scoring engine.
No LLM calls — fully offline.
"""

import pytest

from engine.scoring_engine import ScoringEngine
from models.schemas import (
    ComplianceResult,
    ComplianceStatus,
    Requirement,
    RequirementConditions,
)


def make_req(req_id, mandatory=True, weight=25.0, category="financial") -> Requirement:
    return Requirement(
        requirement_id=req_id,
        name=f"Requirement {req_id}",
        category=category,
        mandatory=mandatory,
        weight=weight,
        required_documents=[],
        required_fields=[],
        conditions=RequirementConditions(rule="test"),
        description="test",
    )


def make_cr(req_id, status: ComplianceStatus, notes="") -> ComplianceResult:
    return ComplianceResult(
        requirement_id=req_id,
        requirement_name=f"Requirement {req_id}",
        status=status,
        notes=notes,
    )


engine = ScoringEngine()


class TestScoringEngine:

    def test_full_score_for_all_pass(self):
        reqs = [make_req("R01", weight=50), make_req("R02", weight=50)]
        results = [make_cr("R01", ComplianceStatus.PASS), make_cr("R02", ComplianceStatus.PASS)]
        report = engine.score(reqs, results)
        assert report.total_score == 100.0
        assert report.score_percentage == 100.0
        assert report.mandatory_requirements_met is True

    def test_zero_score_for_fail(self):
        reqs = [make_req("R01", weight=100)]
        results = [make_cr("R01", ComplianceStatus.FAIL)]
        report = engine.score(reqs, results)
        assert report.total_score == 0.0
        assert report.mandatory_requirements_met is False
        assert len(report.mandatory_fail_reasons) == 1

    def test_partial_score_for_partial(self):
        reqs = [make_req("R01", weight=30)]
        results = [make_cr("R01", ComplianceStatus.PARTIAL)]
        report = engine.score(reqs, results)
        assert report.total_score == pytest.approx(15.0)
        assert report.score_percentage == pytest.approx(50.0)

    def test_partial_for_verification_unavailable(self):
        reqs = [make_req("R01", mandatory=False, weight=20)]
        results = [make_cr("R01", ComplianceStatus.VERIFICATION_UNAVAILABLE)]
        report = engine.score(reqs, results)
        # Excluded from scoring
        assert report.total_score == 0.0
        assert report.max_score == 0.0

    def test_contradiction_scores_zero(self):
        reqs = [make_req("R01", weight=30)]
        results = [make_cr("R01", ComplianceStatus.CONTRADICTION)]
        report = engine.score(reqs, results)
        assert report.total_score == 0.0
        assert report.mandatory_requirements_met is False

    def test_not_applicable_excluded_from_max(self):
        reqs = [make_req("R01", weight=25), make_req("R02", weight=75)]
        results = [
            make_cr("R01", ComplianceStatus.PASS),
            make_cr("R02", ComplianceStatus.NOT_APPLICABLE),
        ]
        report = engine.score(reqs, results)
        # Max score = 25 (R02 excluded), scored = 25
        assert report.max_score == pytest.approx(25.0)
        assert report.total_score == pytest.approx(25.0)
        assert report.score_percentage == pytest.approx(100.0)

    def test_optional_fail_doesnt_affect_mandatory_flag(self):
        reqs = [
            make_req("R01", mandatory=True, weight=70),
            make_req("R02", mandatory=False, weight=30),
        ]
        results = [
            make_cr("R01", ComplianceStatus.PASS),
            make_cr("R02", ComplianceStatus.FAIL),  # optional — should not fail mandatory check
        ]
        report = engine.score(reqs, results)
        assert report.mandatory_requirements_met is True
        assert len(report.mandatory_fail_reasons) == 0

    def test_mandatory_partial_flagged(self):
        reqs = [make_req("R02", mandatory=True, weight=30, category="experience")]
        results = [make_cr("R02", ComplianceStatus.PARTIAL, notes="Only 2/3 projects qualify")]
        report = engine.score(reqs, results)
        assert report.mandatory_requirements_met is False
        assert any("R02" in r for r in report.mandatory_fail_reasons)

    def test_full_dummy_data_scenario(self):
        """
        Replicates dummy data scoring:
        R01 PASS    → 25 × 1.0 = 25.0 pts
        R02 PARTIAL → 30 × 0.5 = 15.0 pts  (mandatory FAIL flagged separately)
        R03 PASS    → 15 × 1.0 = 15.0 pts
        R04 CONTRADICTION → 15 × 0.0 = 0.0 pts (mandatory FAIL flagged)
        R05 VERIFICATION_UNAVAILABLE → Excluded from denominator
        Expected total: 25 + 15 + 15 + 0 = 55.0 / 85.0
        """
        reqs = [
            make_req("R01", mandatory=True, weight=25, category="financial"),
            make_req("R02", mandatory=True, weight=30, category="experience"),
            make_req("R03", mandatory=True, weight=15, category="legal"),
            make_req("R04", mandatory=True, weight=15, category="legal"),
            make_req("R05", mandatory=False, weight=15, category="technical"),
        ]
        results = [
            make_cr("R01", ComplianceStatus.PASS),
            make_cr("R02", ComplianceStatus.PARTIAL, "Only 2/3 projects qualify"),
            make_cr("R03", ComplianceStatus.PASS),
            make_cr("R04", ComplianceStatus.CONTRADICTION, "Name mismatch"),
            make_cr("R05", ComplianceStatus.VERIFICATION_UNAVAILABLE),
        ]
        report = engine.score(reqs, results)
        assert report.total_score == pytest.approx(55.0, abs=0.1)
        assert report.max_score == pytest.approx(85.0, abs=0.1)
        assert report.mandatory_requirements_met is False
        assert len(report.mandatory_fail_reasons) >= 2  # R02 (PARTIAL) and R04 (CONTRADICTION)

    def test_score_breakdown_has_entry_per_requirement(self):
        reqs = [make_req(f"R0{i}", weight=20) for i in range(1, 6)]
        results = [make_cr(f"R0{i}", ComplianceStatus.PASS) for i in range(1, 6)]
        report = engine.score(reqs, results)
        assert len(report.breakdown) == 5

    def test_missing_compliance_result_treated_as_error(self):
        reqs = [make_req("R01", weight=50), make_req("R02", weight=50)]
        results = [make_cr("R01", ComplianceStatus.PASS)]  # R02 missing
        report = engine.score(reqs, results)
        r02_bd = next(bd for bd in report.breakdown if bd.requirement_id == "R02")
        assert r02_bd.status == ComplianceStatus.ERROR
        assert r02_bd.score == 0.0
