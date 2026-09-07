import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { Tender, Bid, ComplianceReport } from "../models/index.js"

const getAdminDashboardStats = asyncHandler(async (req, res) => {
    const totalTenders = await Tender.countDocuments()
    const activeTenders = await Tender.countDocuments({ status: "published" })
    const totalBids = await Bid.countDocuments()
    const highRiskBids = await ComplianceReport.countDocuments({ riskLevel: "High" })

    return res.status(200).json(new ApiResponse(200, {
        totalTenders,
        activeTenders,
        totalBids,
        highRiskBids
    }, "Admin dashboard statistics retrieved"))
})

const getBidderDashboardStats = asyncHandler(async (req, res) => {
    const totalSubmitted = await Bid.countDocuments({ bidder: req.user._id })
    const shortlisted = await Bid.countDocuments({ bidder: req.user._id, status: "shortlisted" })
    const rejected = await Bid.countDocuments({ bidder: req.user._id, status: "rejected" })

    return res.status(200).json(new ApiResponse(200, {
        totalSubmitted,
        shortlisted,
        rejected
    }, "Bidder dashboard statistics retrieved"))
})

export {
    getAdminDashboardStats,
    getBidderDashboardStats
}
