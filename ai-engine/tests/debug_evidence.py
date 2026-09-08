import json
import os
import sys
from pathlib import Path
sys.path.insert(0, os.path.abspath("."))

from dotenv import load_dotenv
load_dotenv()

from agents.evidence_agent import EvidenceRetrievalAgent
from models.schemas import Requirement, BidderDocument
from models.schemas import Requirement, RequirementConditions, BidderDocument

PROFILES_DIR = Path("data/profiles/profile_1_perfect_match")

with open(PROFILES_DIR / "tender.json", encoding="utf-8") as f:
    tender = json.load(f)

with open(PROFILES_DIR / "bidder_documents.json", encoding="utf-8") as f:
    bidder_data = json.load(f)

# Build financial & experience requirements
reqs = [
    Requirement(
        requirement_id="FIN_TURNOVER",
        name="Minimum Average Annual Turnover",
        category="financial",
        mandatory=True,
        weight=10,
        required_documents=["Audited Financial Statements"],
        required_fields=["turnover_fy2023", "turnover_fy2024", "turnover_fy2025"],
        conditions=RequirementConditions(rule="Turnover >= 10 Cr", threshold=100000000),
        description="The bidder must have a minimum average annual turnover of Rs. 10 Crore during the last three financial years (FY 2022-23, FY 2023-24, FY 2024-25)."
    ),
    Requirement(
        requirement_id="EXP_SIMILAR_PROJ",
        name="Similar Project Experience",
        category="experience",
        mandatory=True,
        weight=10,
        required_documents=["Work Order", "Completion Certificate"],
        required_fields=["project_value", "project_type", "completion_date"],
        conditions=RequirementConditions(rule="3 projects >= 2 Cr", minimum_projects=3, minimum_project_value=20000000),
        description="The bidder shall have successfully completed at least three (3) similar infrastructure projects, each of contract value not less than Rs. 2 Crore."
    )
]

docs = [BidderDocument(**d) for d in bidder_data["documents"]]

agent = EvidenceRetrievalAgent()
outputs = agent.retrieve(reqs, docs)

for out in outputs:
    print(f"\nRequirement: {out.requirement_id}")
    print(f"Candidates found: {out.candidate_documents_found}")
    print(f"Relevant evidence items count: {len(out.relevant_evidence)}")
    for ev in out.relevant_evidence:
        print(f"  Field: {ev.extracted_field} | Value: {ev.extracted_value} | Chunk: {ev.chunk_id}")
