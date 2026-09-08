import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { Bid, Tender, AuditLog } from "../models/index.js"

import { addOcrJob } from "../jobs/queues/ocrQueue.js"
import { emitNewBid } from "../sockets/socket.gateway.js"

const submitBid = asyncHandler(async (req, res) => {
    const { bidder_id, tender_id, documents, declared_attributes, folderPath, mockMode } = req.body

    const tender = await Tender.findOne({ tender_id })
    if (!tender) {
        throw new ApiError(404, "Target tender not found")
    }

    const bid = await Bid.create({
        bidder_id: bidder_id || `BID-${Date.now()}`,
        tender_id,
        tender: tender._id,
        bidder: req.user?._id,
        documents: documents || [],
        declared_attributes: declared_attributes || {},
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

    // Notify officer dashboard in real-time
    emitNewBid({
        bidId: bid._id,
        bidder_id: bid.bidder_id,
        tender_id: bid.tender_id,
        tender_number: tender.tender_number || tender.tender_id,
        company_name: req.user?.company_name || req.user?.name || bid.bidder_id,
        submittedAt: bid.submittedAt,
    })

    // Enqueue automated OCR extraction and evaluation pipeline
    try {
        await addOcrJob(bid._id, {
            bidId: bid._id,
            bidder_id: bid.bidder_id,
            tender_id: bid.tender_id,
            folderPath: folderPath || undefined,
            mockMode: mockMode || "altered",
        })
    } catch (queueErr) {
        console.warn(`[BidController] Queue dispatch warning:`, queueErr.message)
    }

    return res.status(201).json(new ApiResponse(201, bid, "Bid submitted successfully and queued for compliance verification"))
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
    const id = req.params.id;
    let bid = null;
    if (id && id.match(/^[0-9a-fA-F]{24}$/)) {
        bid = await Bid.findById(id).populate("documents complianceReport tender bidder");
    }
    if (!bid) {
        bid = await Bid.findOne({ bidder_id: id }).populate("documents complianceReport tender bidder");
    }
    if (!bid) {
        throw new ApiError(404, "Bid not found");
    }
    return res.status(200).json(new ApiResponse(200, bid, "Bid details fetched"));
});

const getAllBids = asyncHandler(async (req, res) => {
    const bids = await Bid.find({}).populate("documents complianceReport tender bidder").sort({ createdAt: -1 });
    return res.status(200).json(new ApiResponse(200, bids, "All bids retrieved successfully"));
});

export {
    submitBid,
    getMyBids,
    getBidsByTenderId,
    getBidById,
    getAllBids
}
