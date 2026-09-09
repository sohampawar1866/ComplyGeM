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
    const id = req.params.bidder_id
    let report = null

    if (id && id.match(/^[0-9a-fA-F]{24}$/)) {
        report = await ComplianceReport.findOne({ $or: [{ _id: id }, { bid: id }, { bidder_id: id }] }).populate("bid decidedBy")
    } else if (id) {
        report = await ComplianceReport.findOne({ bidder_id: id }).populate("bid decidedBy")
        if (!report) {
            // Check if id is a bidder_id on a Bid model
            const matchingBid = await Bid.findOne({ bidder_id: id })
            if (matchingBid?.complianceReport) {
                report = await ComplianceReport.findById(matchingBid.complianceReport).populate("bid decidedBy")
            }
        }
    }

    if (!report) {
        throw new ApiError(404, "Compliance report not found")
    }

    // Access control: Bidders may only view compliance scorecards for their own bids
    if (req.user?.role === "BIDDER") {
        const bid = report.bid?._id ? report.bid : (report.bid ? await Bid.findById(report.bid) : null)
        if (bid && bid.bidder && bid.bidder.toString() !== req.user._id.toString()) {
            throw new ApiError(403, "Access denied: You can only view compliance scorecards for your own bids")
        }
    }

    return res.status(200).json(new ApiResponse(200, report, "Compliance report retrieved"))
})

const renderFinalDecision = asyncHandler(async (req, res) => {
    const { finalDecision, comments, officerName, officer_name } = req.body
    const id = req.params.reportId

    let report = null
    if (id && id.match(/^[0-9a-fA-F]{24}$/)) {
        report = await ComplianceReport.findOne({ $or: [{ _id: id }, { bid: id }, { bidder_id: id }] })
    } else if (id) {
        report = await ComplianceReport.findOne({ bidder_id: id })
    }

    if (!report) {
        const query = (id && id.match(/^[0-9a-fA-F]{24}$/)) ? { $or: [{ _id: id }, { bidder_id: id }] } : { bidder_id: id }
        const bidDoc = await Bid.findOne(query)
        if (bidDoc && bidDoc.complianceReport) {
            report = await ComplianceReport.findById(bidDoc.complianceReport)
        }
    }

    if (!report) {
        throw new ApiError(404, "Compliance report not found")
    }

    let normDecision = "Pending";
    let decisionCode = "PENDING";
    let newStatus = "under_review";

    const cleanDecision = (finalDecision || "").toUpperCase();
    if (cleanDecision.includes("QUALIF") && !cleanDecision.includes("DISQUAL")) {
        normDecision = "Qualified";
        decisionCode = "QUALIFIED";
        newStatus = "shortlisted";
    } else if (cleanDecision.includes("DISQUAL") || cleanDecision.includes("REJECT")) {
        normDecision = "Disqualified";
        decisionCode = "DISQUALIFIED";
        newStatus = "rejected";
    } else if (cleanDecision.includes("CLARIF") || cleanDecision.includes("REVIEW")) {
        normDecision = "Pending";
        decisionCode = "CLARIFICATION_REQUIRED";
        newStatus = "under_review";
    }

    const officerDisplayName = officerName || officer_name || (req.user?.name ? `${req.user.name}` : "Shri Rajesh Kumar (DGM - Procurement, CPCL)");
    const decisionComments = comments || "";

    report.finalDecision = normDecision;
    report.comments = decisionComments;
    report.officer_decision = {
        decision: decisionCode,
        officer_name: officerDisplayName,
        comments: decisionComments,
        decided_at: new Date().toISOString()
    };
    if (req.user?._id) {
        report.decidedBy = req.user._id;
    }
    await report.save();

    if (report.bid) {
        await Bid.findByIdAndUpdate(report.bid, {
            status: newStatus
        });
    }

    await AuditLog.create({
        actor: req.user?._id,
        action: "FINAL_DECISION_RENDERED",
        targetType: "ComplianceReport",
        targetId: report._id,
        metadata: {
            finalDecision: normDecision,
            comments: decisionComments,
            officerName: officerDisplayName,
            bidId: report.bid
        }
    })

    try {
        const { emitBidStatusChanged } = await import("../sockets/socket.gateway.js");
        emitBidStatusChanged({
            bidId: report.bid,
            tender_id: report.tender_id,
            status: newStatus,
        });
    } catch {}

    return res.status(200).json(new ApiResponse(200, report, `Bid decision updated to ${normDecision}`))
})

export {
    saveAgenticReport,
    getComplianceReport,
    renderFinalDecision
}
