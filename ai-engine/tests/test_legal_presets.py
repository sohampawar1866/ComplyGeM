"""
tests/test_legal_presets.py

Unit tests for the legal presets catalog and preset-selection mechanism.
These tests are FAST — no LLM calls, no API keys required.

Run with:
    pytest tests/test_legal_presets.py -v
"""

import pytest
from models.schemas import Requirement


# ------------------------------------------------------------------
#  Catalog loading
# ------------------------------------------------------------------

class TestCatalogLoading:
    """Verify the catalog loads correctly and has expected structure."""

    def test_get_legal_presets_returns_list(self):
        from orchestrator import get_legal_presets
        presets = get_legal_presets()
        assert isinstance(presets, list)
        assert len(presets) == 9, f"Expected 9 presets, got {len(presets)}"

    def test_get_legal_preset_ids_returns_all_ids(self):
        from orchestrator import get_legal_preset_ids
        ids = get_legal_preset_ids()
        expected = {
            "LEG_GST", "LEG_UDYAM", "LEG_PAN", "LEG_EPFO",
            "LEG_ESIC", "LEG_ITR", "LEG_MCA21", "LEG_BLACKLIST", "LEG_STARTUP",
        }
        assert set(ids) == expected

    def test_all_presets_are_valid_requirement_schema(self):
        """Every preset must parse cleanly into the Requirement Pydantic model."""
        from orchestrator import get_legal_presets
        for preset in get_legal_presets():
            req = Requirement(**preset)
            assert req.requirement_id.startswith("LEG_"), (
                f"Legal preset ID should start with LEG_: {req.requirement_id}"
            )
            assert req.category == "legal", (
                f"All presets must have category=legal, got: {req.category}"
            )

    def test_preset_has_verification_keyword(self):
        """Every preset must have a verification keyword for the compliance engine."""
        from orchestrator import get_legal_presets
        for preset in get_legal_presets():
            req = Requirement(**preset)
            assert req.conditions.verification, (
                f"{req.requirement_id} has no conditions.verification set"
            )

    def test_preset_ids_are_unique(self):
        from orchestrator import get_legal_preset_ids
        ids = get_legal_preset_ids()
        assert len(ids) == len(set(ids)), "Duplicate preset IDs found in catalog"

    def test_weights_are_positive(self):
        from orchestrator import get_legal_presets
        for preset in get_legal_presets():
            req = Requirement(**preset)
            assert req.weight > 0, f"{req.requirement_id} has weight <= 0"


# ------------------------------------------------------------------
#  Frontend preset selection simulation
# ------------------------------------------------------------------

class TestPresetSelection:
    """Simulate what the frontend does: select a subset, verify pipeline gets them."""

    def test_select_all_presets(self):
        from orchestrator import get_legal_presets, get_legal_preset_ids
        all_ids = set(get_legal_preset_ids())
        selected = get_legal_preset_ids()  # select all
        selected_reqs = [
            Requirement(**p)
            for p in get_legal_presets()
            if p["requirement_id"] in selected
        ]
        assert len(selected_reqs) == 9

    def test_select_mandatory_only(self):
        """Officer selects only mandatory legal requirements."""
        from orchestrator import get_legal_presets
        mandatory_presets = [
            Requirement(**p) for p in get_legal_presets() if p["mandatory"]
        ]
        mandatory_ids = {r.requirement_id for r in mandatory_presets}
        # These 7 are mandatory in the catalog
        expected_mandatory = {
            "LEG_GST", "LEG_PAN", "LEG_EPFO", "LEG_ESIC",
            "LEG_ITR", "LEG_MCA21", "LEG_BLACKLIST",
        }
        assert mandatory_ids == expected_mandatory

    def test_select_single_preset(self):
        """Officer selects only GST — pipeline should only get GST as a legal req."""
        from orchestrator import get_legal_presets
        selected_ids = {"LEG_GST"}
        selected = [
            Requirement(**p)
            for p in get_legal_presets()
            if p["requirement_id"] in selected_ids
        ]
        assert len(selected) == 1
        assert selected[0].requirement_id == "LEG_GST"
        assert selected[0].conditions.verification == "gst_api"

    def test_select_empty_subset(self):
        """Officer selects no legal presets — pipeline gets zero legal requirements (edge case)."""
        from orchestrator import get_legal_presets
        selected_ids = set()
        selected = [
            Requirement(**p)
            for p in get_legal_presets()
            if p["requirement_id"] in selected_ids
        ]
        assert len(selected) == 0

    def test_select_optional_only(self):
        """Officer selects only optional legal requirements (Udyam + Startup India)."""
        from orchestrator import get_legal_presets
        optional = [
            Requirement(**p) for p in get_legal_presets() if not p["mandatory"]
        ]
        optional_ids = {r.requirement_id for r in optional}
        assert optional_ids == {"LEG_UDYAM", "LEG_STARTUP"}

    def test_unknown_preset_id_is_ignored(self):
        """If the frontend sends an invalid ID, it should be silently ignored (not crash)."""
        from orchestrator import get_legal_presets
        selected_ids = {"LEG_GST", "LEG_NONEXISTENT_BOGUS"}
        selected = [
            Requirement(**p)
            for p in get_legal_presets()
            if p["requirement_id"] in selected_ids
        ]
        assert len(selected) == 1
        assert selected[0].requirement_id == "LEG_GST"


# ------------------------------------------------------------------
#  Merge logic (legal presets + LLM requirements)
# ------------------------------------------------------------------

class TestPresetMergeLogic:
    """Verify that legal presets merge correctly with LLM-parsed requirements."""

    def _make_llm_requirement(self, req_id: str, name: str, category: str) -> Requirement:
        """Helper: create a minimal Requirement as if parsed by the LLM."""
        from models.schemas import RequirementConditions
        return Requirement(
            requirement_id=req_id,
            name=name,
            category=category,
            mandatory=True,
            weight=20,
            required_documents=[],
            required_fields=[],
            conditions=RequirementConditions(rule="test rule"),
            description="LLM-parsed requirement",
        )

    def test_merged_list_has_legal_first(self):
        """Legal presets should appear before LLM-parsed requirements in the merged list."""
        from orchestrator import get_legal_presets
        selected_ids = {"LEG_GST", "LEG_PAN"}
        legal = [
            Requirement(**p)
            for p in get_legal_presets()
            if p["requirement_id"] in selected_ids
        ]
        llm = [self._make_llm_requirement("FIN_TURNOVER", "Annual Turnover", "financial")]
        merged = legal + llm

        assert merged[0].requirement_id in {"LEG_GST", "LEG_PAN"}
        assert merged[-1].requirement_id == "FIN_TURNOVER"

    def test_merged_list_has_no_duplicate_ids(self):
        """IDs across legal presets and LLM-parsed requirements must be unique."""
        from orchestrator import get_legal_presets
        legal = [Requirement(**p) for p in get_legal_presets()]
        llm = [
            self._make_llm_requirement("FIN_TURNOVER", "Turnover", "financial"),
            self._make_llm_requirement("EXP_PROJECTS", "Projects", "experience"),
        ]
        merged = legal + llm
        ids = [r.requirement_id for r in merged]
        assert len(ids) == len(set(ids)), "Duplicate IDs in merged requirement list"

    def test_total_weight_when_all_selected(self):
        """Total weight of 9 legal presets (GST=10, rest=5 each) should equal 50."""
        from orchestrator import get_legal_presets
        total = sum(p["weight"] for p in get_legal_presets())
        assert total == 50, f"Expected total preset weight = 50, got {total}"
