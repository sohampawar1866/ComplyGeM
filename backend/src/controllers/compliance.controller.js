import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { ComplianceReport, Bid, AuditLog } from "../models/index.js"

const saveAgenticReport = asyncHandler(async (req, res) => {
    const {
        bidder_id,
        tender_id,
        overallScore,
        riskLevel,
        verifications,
        documentChecks,
        criteriaEvaluations,
        aiSummary,
        aiRecommendation
    } = req.body

    const bid = await Bid.findOne({ bidder_id })
    if (!bid) {
        throw new ApiError(404, "Bid not found")
    }

    const report = await ComplianceReport.create({
        bid: bid._id,
        bidder_id,
        tender_id,
        overallScore,
        riskLevel,
        verifications,
        documentChecks,
        criteriaEvaluations,
        aiSummary,
        aiRecommendation
    })

    bid.complianceReport = report._id
    bid.status = riskLevel === "High" ? "flagged" : "verified"
    await bid.save()

    return res.status(201).json(new ApiResponse(201, report, "Agentic AI compliance report saved"))
})

const getComplianceReport = asyncHandler(async (req, res) => {
    const report = await ComplianceReport.findOne({ bidder_id: req.params.bidder_id })
    if (!report) {
        throw new ApiError(404, "Compliance report not found")
    }
    return res.status(200).json(new ApiResponse(200, report, "Compliance report retrieved"))
})

const renderFinalDecision = asyncHandler(async (req, res) => {
    const { finalDecision } = req.body

    const report = await ComplianceReport.findById(req.params.reportId)
    if (!report) {
        throw new ApiError(404, "Compliance report not found")
    }

    report.finalDecision = finalDecision
    report.decidedBy = req.user?._id
    await report.save()

    await Bid.findByIdAndUpdate(report.bid, {
        status: finalDecision === "Qualified" ? "shortlisted" : "rejected"
    })

    await AuditLog.create({
        actor: req.user?._id,
        action: "FINAL_DECISION_RENDERED",
        targetType: "ComplianceReport",
        targetId: report._id,
        metadata: { finalDecision }
    })

    return res.status(200).json(new ApiResponse(200, report, `Bid decision updated to ${finalDecision}`))
})

export {
    saveAgenticReport,
    getComplianceReport,
    renderFinalDecision
}
