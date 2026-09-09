"""
models/schemas.py
All Pydantic v2 data models for the PS-100 agentic pipeline.
"""

from __future__ import annotations

from datetime import date
from enum import Enum
from typing import Any, Dict, List, Literal, Optional

from pydantic import BaseModel, Field, AliasChoices


# ─────────────────────────────────────────────────────────
#  Enums
# ─────────────────────────────────────────────────────────


class ComplianceStatus(str, Enum):
    PASS = "PASS"
    FAIL = "FAIL"
    PARTIAL = "PARTIAL"
    INSUFFICIENT_EVIDENCE = "INSUFFICIENT_EVIDENCE"
    CONTRADICTION = "CONTRADICTION"
    NOT_APPLICABLE = "NOT_APPLICABLE"
    VERIFICATION_UNAVAILABLE = "VERIFICATION_UNAVAILABLE"
    ERROR = "ERROR"


class APIResponseStatus(str, Enum):
    SUCCESS = "SUCCESS"
    NOT_FOUND = "NOT_FOUND"
    API_UNAVAILABLE = "API_UNAVAILABLE"
    ERROR = "ERROR"
    MANUAL_REVIEW = "MANUAL_REVIEW"


class CriticDecisionEnum(str, Enum):
    VALID = "VALID"
    REGENERATE = "REGENERATE"
    FLAG_FOR_HUMAN_REVIEW = "FLAG_FOR_HUMAN_REVIEW"


# ─────────────────────────────────────────────────────────
#  Requirement Schema
# ─────────────────────────────────────────────────────────


class RequirementConditions(BaseModel):
    rule: Optional[str] = Field(default="", description="Human-readable rule string")
    threshold: Optional[float] = Field(None, description="Numeric threshold for comparison")
    operator: Optional[str] = Field(None, description="Comparison operator: >=, <=, ==, >")
    period: Optional[str] = Field(None, description="Time period label, e.g. last_3_financial_years")
    unit: Optional[str] = Field(None, description="Unit of measure e.g. INR, years")
    minimum_projects: Optional[int] = Field(None, description="Min number of qualifying projects")
    minimum_project_value: Optional[float] = Field(None, description="Min value per project in INR")
    period_years: Optional[int] = Field(None, description="Lookback period in years")
    project_type: Optional[str] = Field(None, description="Required project category")
    verification: Optional[str] = Field(None, description="Verification source e.g. gst_api")
    bid_submission_date: Optional[str] = Field(None, description="ISO date of bid deadline")


class Requirement(BaseModel):
    requirement_id: str
    name: str
    category: Literal["financial", "experience", "legal", "technical"]
    mandatory: bool
    weight: float = Field(ge=0, le=100)
    required_documents: List[str]
    required_fields: List[str]
    conditions: RequirementConditions
    description: str


# ─────────────────────────────────────────────────────────
#  Document / Chunk Schema (bidder side)
# ─────────────────────────────────────────────────────────


class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class DocumentChunk(BaseModel):
    chunk_id: str
    page: int
    text: str
    bounding_box: Optional[BoundingBox] = None


class BidderDocument(BaseModel):
    document_id: str
    document_type: str
    ocr_type: Literal["structured", "raw"] = "raw"
    filename: str
    pages: int = 1
    # For ocr_type == "structured" (legal entity docs — fixed schema per type)
    fields: Optional[Dict[str, Any]] = None
    # For ocr_type == "raw" (bid docs and tender doc — LLM reads full page text)
    parsed_text_chunks: Optional[List[DocumentChunk]] = None

    @property
    def is_structured(self) -> bool:
        return self.ocr_type == "structured"

    @property
    def is_raw(self) -> bool:
        return self.ocr_type == "raw"


class BidderSubmission(BaseModel):
    bidder_id: str
    bidder_name: str
    tender_id: str
    submission_date: str
    documents: List[BidderDocument]


class TenderInput(BaseModel):
    tender_id: str
    title: str
    department: str = Field(validation_alias=AliasChoices("department", "authority"))
    published_date: Optional[str] = None
    bid_deadline: Optional[str] = None
    estimated_value_inr: Optional[float] = None
    gem_portal_id: Optional[str] = None
    tender_text: str


# ─────────────────────────────────────────────────────────
#  Evidence
# ─────────────────────────────────────────────────────────


class Evidence(BaseModel):
    evidence_id: str
    requirement_id: str
    document_id: str
    chunk_id: str
    page: int
    extracted_field: str
    extracted_value: Any
    raw_text: str
    source_sentence: Optional[str] = None
    pipeline_confidence: float = Field(ge=0.0, le=1.0)
    ocr_confidence: Optional[float] = None
    hallucination_detected: bool = False
    bounding_box: Optional[BoundingBox] = None


class RejectedEvidence(BaseModel):
    document_id: str
    chunk_id: str
    page: int
    rejection_reason: str


class EvidenceRetrievalOutput(BaseModel):
    requirement_id: str
    candidate_documents_found: int
    relevant_evidence: List[Evidence]
    rejected_evidence: List[RejectedEvidence]


# ─────────────────────────────────────────────────────────
#  Verification Results
# ─────────────────────────────────────────────────────────


class VerificationDiscrepancy(BaseModel):
    field: str
    bidder_declared: str
    api_returned: str
    discrepancy_type: str
    severity: Literal["LOW", "MEDIUM", "HIGH"] = "MEDIUM"


class RawAPIResponse(BaseModel):
    verification_id: str = Field(default_factory=lambda: f"VER-{uuid.uuid4().hex[:8].upper()}")
    type: str = "api_verification"
    api: str = "GOV_API"
    identifier: str = ""
    status: APIResponseStatus = APIResponseStatus.SUCCESS
    api_response: Optional[Dict[str, Any]] = Field(default=None, validation_alias=AliasChoices("api_response", "data"))
    notes: str = ""


class VerificationPayload(BaseModel):
    verifications: List[RawAPIResponse]


# ─────────────────────────────────────────────────────────
#  Compliance Engine Output
# ─────────────────────────────────────────────────────────


class ComplianceResult(BaseModel):
    requirement_id: str
    requirement_name: str
    status: ComplianceStatus
    calculated_value: Optional[Any] = None
    threshold: Optional[Any] = None
    calculation_detail: Optional[Dict[str, Any]] = None
    evidence_ids: List[str] = []
    verification_id: Optional[str] = None
    api_status: Optional[str] = None
    discrepancy: Optional[VerificationDiscrepancy] = None
    notes: str = ""


# ─────────────────────────────────────────────────────────
#  Investigator Agent
# ─────────────────────────────────────────────────────────


class InvestigationOutput(BaseModel):
    requirement_id: str
    discrepancy_type: str
    
    # Explicit mapping for the UI
    detected_in_bid: str = Field(default="UNKNOWN", description="The exact text/value detected in the bidder documents")
    detected_in_gov_api: str = Field(default="UNKNOWN", description="The exact text/value returned by the official API")
    field_in_question: str = Field(default="UNKNOWN", description="The name of the field that mismatched (e.g. 'Legal Name', 'PAN')")
    
    investigation_steps: List[str] = Field(default_factory=list)
    findings: str = Field(default="Discrepancy investigated.")
    status: Literal["RESOLVED", "UNRESOLVED", "ESCALATE"] = Field(default="ESCALATE")
    escalate_to_human: bool = Field(default=True)
    human_recommendation: Optional[str] = Field(default="Manual review required.")


class InvestigationReport(BaseModel):
    investigation_id: str
    trigger: str
    requirement_id: str
    discrepancy_type: str
    
    # Explicit mapping for the UI
    detected_in_bid: str
    detected_in_gov_api: str
    field_in_question: str
    
    status: Literal["RESOLVED", "UNRESOLVED", "ESCALATE"]
    agent_reasoning: str
    evidence_examined: List[str]
    findings: str
    human_recommendation: Optional[str] = None
    escalate_to_human: bool


# ─────────────────────────────────────────────────────────
#  Scoring
# ─────────────────────────────────────────────────────────


class ScoreBreakdown(BaseModel):
    requirement_id: str
    weight: float
    score: float
    status: ComplianceStatus
    reason: str


class ScoreReport(BaseModel):
    total_score: float
    max_score: float
    score_percentage: float
    breakdown: List[ScoreBreakdown]
    mandatory_requirements_met: bool
    mandatory_fail_reasons: List[str]


# ─────────────────────────────────────────────────────────
#  Recommendation LLM
# ─────────────────────────────────────────────────────────


class RecommendationFlag(BaseModel):
    flag: str
    requirement_id: str
    detail: str


class RecommendationReport(BaseModel):
    recommendation_id: str
    generated_by: str = "RecommendationLLM"
    narrative: str
    structured_flags: List[RecommendationFlag]
    overall_assessment: Literal[
        "RECOMMEND_AWARD", "REFER_TO_EVALUATOR", "RECOMMEND_REJECT", "HOLD_FOR_VERIFICATION"
    ]


# ─────────────────────────────────────────────────────────
#  Critic Agent
# ─────────────────────────────────────────────────────────


class CriticCheck(BaseModel):
    check: str
    result: Literal["PASS", "FAIL"]
    detail: str


class CriticDecision(BaseModel):
    decision: CriticDecisionEnum
    checks_performed: List[CriticCheck]
    notes: str


# ─────────────────────────────────────────────────────────
#  Requirement Summary (slim frontend payload)
# ─────────────────────────────────────────────────────────


class RequirementSummary(BaseModel):
    """One compact row per requirement for frontend consumption."""
    requirement_id: str
    name: str
    category: str
    mandatory: bool
    status: str
    score_awarded: float
    score_max: float
    evidence_count: int
    verification_api: Optional[str] = None
    bidder_declared: Optional[str] = None   # key value from bidder docs
    api_returned: Optional[str] = None      # corresponding API value
    notes: Optional[str] = None
    needs_human_review: bool = False


# ─────────────────────────────────────────────────────────
#  3-Section UI Frontend Payload Schemas
# ─────────────────────────────────────────────────────────


class LegalInputBidderDeclared(BaseModel):
    field_name: Optional[str] = None
    value: Optional[Any] = None
    document_name: Optional[str] = None
    document_source: Optional[str] = None


class LegalOutputGovAPI(BaseModel):
    api_name: Optional[str] = None
    status: Optional[str] = None
    verified_data: Optional[Dict[str, Any]] = None


class LegalDiscrepancy(BaseModel):
    field: Optional[str] = None
    bidder_declared: Optional[Any] = None
    api_returned: Optional[Any] = None
    difference_type: Optional[str] = None
    resolution: Optional[str] = None
    resolution_notes: Optional[str] = None


class LegalRequirementItem(BaseModel):
    preset_id: str
    name: str
    mandatory: bool
    status: str
    is_correct: bool
    input_bidder_declared: Optional[LegalInputBidderDeclared] = None
    output_gov_api: Optional[LegalOutputGovAPI] = None
    discrepancy: Optional[LegalDiscrepancy] = None
    investigation_report: Optional[InvestigationReport] = None
    notes: Optional[str] = None


class Section1LegalRequirements(BaseModel):
    summary: Dict[str, Any]
    items: List[LegalRequirementItem]


class AdditionalEvidenceItem(BaseModel):
    field: Optional[str] = None
    extracted_number: Optional[float] = None
    display_value: Optional[str] = None
    project_name: Optional[str] = None
    client: Optional[str] = None
    project_value: Optional[float] = None
    project_type: Optional[str] = None
    completion_date: Optional[str] = None
    qualifies: Optional[bool] = None
    disqualification_reason: Optional[str] = None
    certification_body: Optional[str] = None
    standard: Optional[str] = None
    certificate_number: Optional[str] = None
    expiry_date: Optional[str] = None
    source_document: Optional[str] = None
    page_number: Optional[int] = None
    chunk_id: Optional[str] = None
    verbatim_text: Optional[str] = None


class AdditionalEvaluationCalculation(BaseModel):
    calculated_average: Optional[float] = None
    display_calculated: Optional[str] = None
    required_threshold: Optional[float] = None
    display_threshold: Optional[str] = None
    operator: Optional[str] = None
    condition_met: Optional[bool] = None
    qualifying_projects_found: Optional[int] = None
    required_projects_count: Optional[int] = None
    shortfall: Optional[str] = None
    score_awarded: float = 0.0
    score_max: float = 0.0


class AdditionalDocumentItem(BaseModel):
    requirement_id: str
    name: str
    category: str
    mandatory: bool
    status: str
    tender_rule: Optional[str] = None
    bidder_extracted_evidence: List[AdditionalEvidenceItem] = Field(default_factory=list)
    evaluation_calculation: Optional[AdditionalEvaluationCalculation] = None
    investigation_report: Optional[InvestigationReport] = None
    notes: Optional[str] = None


class Section2AdditionalDocuments(BaseModel):
    summary: Dict[str, Any]
    items: List[AdditionalDocumentItem]


class Section3FinalSummary(BaseModel):
    overall_verdict: Dict[str, Any]
    error_and_flag_counters: Dict[str, Any]
    high_priority_flags: List[Dict[str, Any]] = Field(default_factory=list)
    critic_report: Dict[str, Any] = Field(default_factory=dict)
    executive_narrative: str = ""


# ─────────────────────────────────────────────────────────
#  Final Evaluation Report
# ─────────────────────────────────────────────────────────


class AuditEntry(BaseModel):
    node_name: str
    timestamp: str
    llm_prompt_hash: Optional[str] = None
    llm_response_raw: Optional[str] = None
    decision: str
    duration_ms: int


class EvaluationReport(BaseModel):
    # Top-level 3-section UI contract
    metadata: Dict[str, Any] = Field(default_factory=dict)
    section_1_legal_requirements: Optional[Section1LegalRequirements] = None
    section_2_additional_documents: Optional[Section2AdditionalDocuments] = None
    section_3_final_summary: Optional[Section3FinalSummary] = None

    # Pipeline audit & backward-compatible accessors
    run_id: str = ""
    tender_id: str = ""
    bidder_id: str = ""
    bidder_name: str = ""
    run_timestamp: str = ""
    requirement_summary: List[RequirementSummary] = Field(default_factory=list)
    evidence_retrieved: List[Evidence] = Field(default_factory=list)
    compliance_results: List[ComplianceResult] = Field(default_factory=list)
    investigation_reports: List[InvestigationReport] = Field(default_factory=list)
    score_report: Optional[ScoreReport] = None
    recommendation: Optional[RecommendationReport] = None
    critic_decision: Optional[CriticDecision] = None
    final_status: str = ""
    review_required_reasons: List[str] = Field(default_factory=list)
    pipeline_audit_log: List[AuditEntry] = Field(default_factory=list)

    def to_ui_payload(self) -> Dict[str, Any]:
        """Returns the clean 3-section payload designed for frontend UI consumption."""
        return {
            "metadata": self.metadata,
            "section_1_legal_requirements": self.section_1_legal_requirements.model_dump() if self.section_1_legal_requirements else {},
            "section_2_additional_documents": self.section_2_additional_documents.model_dump() if self.section_2_additional_documents else {},
            "section_3_final_summary": self.section_3_final_summary.model_dump() if self.section_3_final_summary else {},
        }


# ─────────────────────────────────────────────────────────
#  LangGraph State
# ─────────────────────────────────────────────────────────


from typing import TypedDict, Annotated
import operator


class AgentState(TypedDict):
    """Shared state flowing through the LangGraph pipeline."""

    # Raw inputs (supplied by caller)
    tender_id: str
    bidder_id: str
    bidder_name: str
    tender_text: str                                     # raw tender clause text
    selected_legal_preset_ids: List[str]                 # legal presets selected by officer
    bidder_documents: List[Dict[str, Any]]               # serialised BidderDocument list
    raw_api_responses: List[Dict[str, Any]]              # serialised RawAPIResponse list

    # Intermediate (populated by pipeline nodes)
    requirements: List[Dict[str, Any]]                   # serialised Requirement list — filled by node_parse_requirements
    evidence: List[Dict[str, Any]]                       # serialised Evidence list
    compliance_results: List[Dict[str, Any]]             # serialised ComplianceResult list
    discrepancies: List[Dict[str, Any]]                  # compliance_results where CONTRADICTION
    investigation_reports: List[Dict[str, Any]]          # serialised InvestigationReport list

    # Outputs
    score_report: Optional[Dict[str, Any]]
    recommendation: Optional[Dict[str, Any]]
    critic_decision: Optional[Dict[str, Any]]
    final_report: Optional[Dict[str, Any]]

    # Control
    critic_override: bool
    critic_retries: int
    unverified_requirements: List[str]
    pipeline_audit_log: Annotated[list, operator.add]
    errors: List[str]
