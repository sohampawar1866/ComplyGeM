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


from agents.key_rotator import get_next_groq_api_key


class RequirementUnderstandingAgent:
    """
    Uses ChatGroq with structured output to convert tender text
    into a validated list of Requirement objects.
    """

    def __init__(self, model: str = None):
        if not model:
            model = os.environ.get("GROQ_MODEL", "openai/gpt-oss-20b")
        self.llm = ChatGroq(
            model=model,
            temperature=0,
            api_key=get_next_groq_api_key(),
        ).with_structured_output(ExtractedRequirements, method="json_mode")

    def extract(self, tender_text: str) -> List[Requirement]:
        """
        Extract requirements from tender text.

        Args:
            tender_text: Raw tender document text.

        Returns:
            List of validated Requirement objects.
        """
        messages = [
            ("system", _SYSTEM_PROMPT),
            ("human", f"Extract all requirements from this tender text:\n\n{tender_text}"),
        ]

        result: ExtractedRequirements = self.llm.invoke(messages)
        return result.requirements
