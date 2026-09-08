import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { ComplianceReport, AuditLog, Tender } from "../models/index.js"

const getShortlistSuggestions = asyncHandler(async (req, res) => {
    const param = req.params.tender_id
    let targetTenderId = param
    if (mongoose.isValidObjectId(param)) {
        const tender = await Tender.findById(param)
        if (tender?.tender_id) {
            targetTenderId = tender.tender_id
        }
    }
    const reports = await ComplianceReport.find({
        $or: [{ tender_id: targetTenderId }, { tender_id: param }]
    })
        .populate({ path: "bid", populate: { path: "bidder documents" } })
        .populate("decidedBy")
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
