import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { Bid, Tender, AuditLog } from "../models/index.js"

const submitBid = asyncHandler(async (req, res) => {
    const { bidder_id, tender_id, documents, declared_attributes } = req.body

    const tender = await Tender.findOne({ tender_id })
    if (!tender) {
        throw new ApiError(404, "Target tender not found")
    }

    const bid = await Bid.create({
        bidder_id,
        tender_id,
        tender: tender._id,
        bidder: req.user?._id,
        documents,
        declared_attributes,
        status: "submitted"
    })

    tender.totalBidsReceived += 1
    await tender.save()

    await AuditLog.create({
        actor: req.user?._id,
        action: "BID_SUBMITTED",
        targetType: "Bid",
        targetId: bid._id
    })

    return res.status(201).json(new ApiResponse(201, bid, "Bid submitted successfully"))
})

const getMyBids = asyncHandler(async (req, res) => {
    const bids = await Bid.find({ bidder: req.user._id }).populate("complianceReport").sort({ createdAt: -1 })
    return res.status(200).json(new ApiResponse(200, bids, "Bids retrieved successfully"))
})

const getBidsByTenderId = asyncHandler(async (req, res) => {
    const bids = await Bid.find({ tender_id: req.params.tender_id }).populate("complianceReport bidder").sort({ createdAt: -1 })
    return res.status(200).json(new ApiResponse(200, bids, "Tender bids retrieved successfully"))
})

const getBidById = asyncHandler(async (req, res) => {
    const bid = await Bid.findById(req.params.id).populate("documents complianceReport tender bidder")
    if (!bid) {
        throw new ApiError(404, "Bid not found")
    }
    return res.status(200).json(new ApiResponse(200, bid, "Bid details fetched"))
})

export {
    submitBid,
    getMyBids,
    getBidsByTenderId,
    getBidById
}
