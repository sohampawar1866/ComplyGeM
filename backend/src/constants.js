export const DOCUMENT_TYPES = [
    "PAN_CARD",
    "GST_CERTIFICATE",
    "UDYAM_CERTIFICATE",
    "UDYAM_MSME",
    "GST_REGISTRATION",
    "GST_RETURNS",
    "ITR",
    "MAKE_IN_INDIA",
    "EPFO",
    "ESIC",
    "STARTUP_INDIA",
    "NSIC",
    "OEM_AUTHORIZATION",
    "BLACKLIST_DECLARATION",
    "DIGILOCKER_DOC",
    "OTHER",
];

export const CRITERIA_OPERATORS = [">=", "<=", "==", "!=", ">", "<", "gte", "lte", "eq", "gt", "lt", "contains", "in", "ne"];

export const BID_STATUSES = [
    "submitted",
    "under_review",
    "verified",
    "flagged",
    "shortlisted",
    "rejected",
];

export const TENDER_STATUSES = ["draft", "published", "closed", "awarded"];

export const DOCUMENT_VERIFICATION_STATUSES = [
    "pending",
    "verified",
    "mismatch",
    "missing",
    "invalid",
];

export const GOV_API_VERIFICATION_STATUSES = [
    "VERIFIED",
    "MISMATCH",
    "NOT_FOUND",
    "FAILED",
    "PENDING",
];

export const DISCREPANCY_TYPES = [
    "NAME_MISMATCH",
    "NUMBER_MISMATCH",
    "STATUS_INVALID",
    "EXPIRED",
    "DATE_MISMATCH",
    "NONE",
];

export const DISCREPANCY_SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL", "NONE"];

export const RISK_LEVELS = ["Low", "Medium", "High", "LOW", "MEDIUM", "HIGH"];

export const AI_RECOMMENDATIONS = ["Qualify", "Reject", "Manual Review"];

export const FINAL_DECISIONS = ["Pending", "Qualified", "Disqualified"];

export const PORTAL_TYPES = [
    "GSTN",
    "UDYAM",
    "PAN",
    "EPFO",
    "ESIC",
    "STARTUP_INDIA",
    "NSIC",
    "MCA21",
    "BLACKLIST",
];

export const USER_ROLES = ["BIDDER", "PROCUREMENT_OFFICER", "ADMIN", "SUPERADMIN"];
