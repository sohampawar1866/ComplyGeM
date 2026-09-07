import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { ComplianceReport, AuditLog } from "../models/index.js"

const getShortlistSuggestions = asyncHandler(async (req, res) => {
    const reports = await ComplianceReport.find({ tender_id: req.params.tender_id })
        .populate("bid decidedBy")
        .sort({ overallScore: -1 })

    return res.status(200).json(new ApiResponse(200, reports, "Shortlist suggestions generated"))
})

const getAuditLogs = asyncHandler(async (req, res) => {
    const logs = await AuditLog.find().populate("actor").sort({ createdAt: -1 })
    return res.status(200).json(new ApiResponse(200, logs, "Audit logs fetched successfully"))
})

export {
    getShortlistSuggestions,
    getAuditLogs
}
