"""
agents/requirement_agent.py

Requirement Understanding Agent.
Interprets raw tender text and produces a structured list of Requirement objects.
LLM role: interpret language → schema only. No compliance decisions.
"""

from __future__ import annotations

import json
import os
from typing import List

from langchain_groq import ChatGroq
from pydantic import BaseModel, Field

from models.schemas import Requirement, RequirementConditions


# ─────────────────────────────────────────────────────────
#  Structured output schema for the LLM
# ─────────────────────────────────────────────────────────


class ExtractedRequirements(BaseModel):
    """Wrapper for the LLM to return a list of requirements."""
    requirements: List[Requirement] = Field(
        description="List of structured requirements extracted from tender text"
    )


# ─────────────────────────────────────────────────────────
#  System prompt
# ─────────────────────────────────────────────────────────

_SYSTEM_PROMPT = """Respond in JSON format.

You are a Government Procurement Requirement Analyst.

Your ONLY job is to read a tender document and extract structured requirements.
You do NOT make compliance decisions. You do NOT evaluate bidders.

Produce a JSON object with a single key "requirements" containing a list of requirement objects.
For each requirement found, the object must have these fields:
- requirement_id: descriptive semantic string like "FIN_TURNOVER", "EXP_SIMILAR", "TEC_ISO", etc.
- name: short descriptive name
- category: one of "financial", "experience", "technical" (ignore legal requirements like GST, PAN, etc. as they are handled separately)
- mandatory: true or false
- weight: numeric score weight out of 100
- required_documents: list of document type strings
- required_fields: list of field name strings to extract from documents
- conditions: object with rule, threshold, operator, period, unit, minimum_projects,
              minimum_project_value, period_years, project_type, verification,
              bid_submission_date (use null for fields that don't apply)
- description: verbatim or closely paraphrased clause from the tender

RULES:
1. Be precise about thresholds — convert "₹10 crore" to 100000000 (INR).
2. For financial requirements, always set threshold and operator (e.g. ">=").
3. For experience requirements, always set minimum_projects, minimum_project_value, period_years.
4. For technical requirements, set verification appropriately.
5. mandatory = true unless the tender says "preferred", "desirable", or "optional".
6. Return ONLY the JSON object with the "requirements" key.

EXAMPLES:
"Bidder must have average annual turnover of at least ₹10 crore for last 3 years"
→ category: financial, requirement_id: "FIN_TURNOVER", threshold: 100000000, operator: ">=", period: "last_3_financial_years"

"Successfully completed 3 similar projects worth ₹2 crore in last 5 years"
→ category: experience, requirement_id: "EXP_SIMILAR_PROJ", minimum_projects: 3, minimum_project_value: 20000000, period_years: 5
"""


# ─────────────────────────────────────────────────────────
#  Agent
# ─────────────────────────────────────────────────────────


import re
from agents.key_rotator import get_next_groq_api_key


class RequirementUnderstandingAgent:
    """
    Uses ChatGroq with structured output to convert tender text
    into a validated list of Requirement objects, with deterministic fallback.
    """

    def __init__(self, model: str = None):
        if not model:
            model = os.environ.get("GROQ_MODEL", "openai/gpt-oss-20b")
        self.model = model

    def _get_llm(self):
        return ChatGroq(
            model=self.model,
            temperature=0,
            api_key=get_next_groq_api_key(),
        ).with_structured_output(ExtractedRequirements, method="json_mode")

    def extract(self, tender_text: str) -> List[Requirement]:
        """
        Extract requirements from tender text with graceful deterministic fallback.
        """
        try:
            llm = self._get_llm()
            messages = [
                ("system", _SYSTEM_PROMPT),
                ("human", f"Extract all requirements from this tender text:\n\n{tender_text}"),
            ]
            result: ExtractedRequirements = llm.invoke(messages)
            if result and result.requirements:
                return result.requirements
        except Exception as exc:
            print(f"[RequirementAgent] LLM extraction notice ({exc}). Running deterministic parser.")

        return self._extract_deterministic(tender_text)

    def _extract_deterministic(self, tender_text: str) -> List[Requirement]:
        """Deterministic parser extracting financial, experience, and technical criteria."""
        reqs: List[Requirement] = []
        text = str(tender_text or "")
        lower = text.lower()

        # 1. Financial Turnover
        turnover_match = re.search(r'(?:turnover|financial\s+capacity)[\s\w\:\-–₹rs\.]*?(\d+(?:\.\d+)?)\s*(cr|crore|lakh|inr)', lower)
        threshold = 50000000.0  # default 5 Cr
        if turnover_match:
            num = float(turnover_match.group(1))
            unit = turnover_match.group(2)
            if "cr" in unit:
                threshold = num * 10000000.0
            elif "lakh" in unit:
                threshold = num * 100000.0

        reqs.append(Requirement(
            requirement_id="FIN_TURNOVER",
            name="Average Annual Financial Turnover",
            category="financial",
            mandatory=True,
            weight=25,
            required_documents=["audited_balance_sheet", "financial_statements"],
            required_fields=["annual_turnover", "average_turnover", "turnover_fy2023", "turnover_fy2024", "turnover_fy2025"],
            conditions=RequirementConditions(
                rule=f"average_turnover >= {threshold}",
                threshold=threshold,
                operator=">=",
                period="last_3_financial_years",
                unit="INR",
            ),
            description=f"Bidder must have average annual financial turnover of at least Rs. {threshold/1e7:.2f} Cr over the last 3 financial years.",
        ))

        # 2. Similar Experience
        min_proj = 1
        min_val = 10000000.0
        exp_match = re.search(r'(\d+)\s*(?:similar)?\s*project', lower)
        if exp_match:
            min_proj = int(exp_match.group(1))

        reqs.append(Requirement(
            requirement_id="EXP_SIMILAR_PROJ",
            name="Past Technical Experience in Similar Projects",
            category="experience",
            mandatory=True,
            weight=25,
            required_documents=["experience_certificate", "work_order", "completion_certificate"],
            required_fields=["project_name", "project_value", "completion_date", "project_type"],
            conditions=RequirementConditions(
                rule=f"completed_projects >= {min_proj}",
                minimum_projects=min_proj,
                minimum_project_value=min_val,
                period_years=5,
                project_type="turnaround_or_maintenance",
            ),
            description=f"Bidder must have successfully executed at least {min_proj} similar scope project(s) within the last 5 years.",
        ))

        # 3. Technical & Quality Standard
        reqs.append(Requirement(
            requirement_id="TEC_ISO9001",
            name="Quality Management & Technical Certification",
            category="technical",
            mandatory=False,
            weight=10,
            required_documents=["iso_certificate", "quality_certificate", "bis_license"],
            required_fields=["certificate_number", "issuing_body", "valid_until", "expiry_date"],
            conditions=RequirementConditions(
                rule="certificate is valid and unexpired",
                verification="iso_verification",
            ),
            description="Bidder must possess valid Quality Management (ISO 9001) or equivalent standard certification.",
        ))

        return reqs
