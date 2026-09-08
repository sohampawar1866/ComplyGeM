"""
tests/test_profiles_fast.py

Fast validation tests for all 4 test profile dataset configurations.
Ensures JSON schemas, preset selection counts (> 5), valid catalog IDs, and fields load cleanly.
"""

import json
from pathlib import Path
import pytest
from models.schemas import (
    BidderDocument,
    BidderSubmission,
    RawAPIResponse,
    Requirement,
    TenderInput,
    VerificationPayload,
)

PROFILES_DIR = Path(__file__).parent.parent / "data" / "profiles"
LEGAL_PRESETS_PATH = Path(__file__).parent.parent / "data" / "legal_presets.json"


@pytest.fixture(scope="session")
def valid_preset_ids():
    with open(LEGAL_PRESETS_PATH, encoding="utf-8") as f:
        catalog = json.load(f)
    return {p["requirement_id"] for p in catalog["presets"]}


@pytest.mark.parametrize("profile_name", [
    "profile_1_perfect_match",
    "profile_2_incorrect_data",
    "profile_3_missing_fields",
    "profile_4_complex_scenario",
])
class TestProfileIntegrity:

    def test_profile_directory_exists(self, profile_name):
        path = PROFILES_DIR / profile_name
        assert path.exists(), f"Profile directory missing: {path}"

    def test_selected_presets_valid_and_count(self, profile_name, valid_preset_ids):
        path = PROFILES_DIR / profile_name / "selected_presets.json"
        with open(path, encoding="utf-8") as f:
            presets = json.load(f)
        assert isinstance(presets, list)
        assert len(presets) > 5, f"Profile {profile_name} must have > 5 legal presets selected, found {len(presets)}"
        for pid in presets:
            assert pid in valid_preset_ids, f"Profile {profile_name} selected invalid preset ID: '{pid}'"

    def test_tender_json_valid_schema(self, profile_name):
        path = PROFILES_DIR / profile_name / "tender.json"
        with open(path, encoding="utf-8") as f:
            tender_data = json.load(f)
        tender_obj = TenderInput(**tender_data)
        assert tender_obj.tender_id
        assert tender_obj.title
        assert tender_obj.department
        assert tender_obj.published_date
        assert tender_obj.bid_deadline
        assert tender_obj.estimated_value_inr is not None
        assert tender_obj.gem_portal_id
        assert tender_obj.tender_text

    def test_verifications_parse_pydantic(self, profile_name):
        path = PROFILES_DIR / profile_name / "verification.json"
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        payload = VerificationPayload(**data)
        assert len(payload.verifications) > 0

    def test_bidder_documents_parse_pydantic(self, profile_name):
        path = PROFILES_DIR / profile_name / "bidder_documents.json"
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        submission = BidderSubmission(**data)
        assert submission.bidder_id
        assert submission.bidder_name
        assert submission.tender_id
        assert submission.submission_date
        assert len(submission.documents) > 0
