import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { Bid, Tender, AuditLog, Document, DebarmentRecord, Subscription } from "../models/index.js"

import { addOcrJob } from "../jobs/queues/ocrQueue.js"
import { emitNewBid } from "../sockets/socket.gateway.js"

const submitBid = asyncHandler(async (req, res) => {
    const { bidder_id, tender_id, documents, declared_attributes, folderPath, mockMode, gstin } = req.body

    // Check GFR 151 Debarment status before accepting submission
    const targetGstin = (gstin || req.user?.gstin || "").trim().toUpperCase()
    if (targetGstin) {
        const debarment = await DebarmentRecord.findOne({
            vendorGstin: targetGstin,
            status: "ACTIVE",
            effectiveUntil: { $gt: new Date() },
        })
        if (debarment) {
            throw new ApiError(
                403,
                `Proposal Submission Blocked: Vendor (${debarment.vendorName}) is currently debarred under GFR 151 (${debarment.gfrRuleCitation}) until ${new Date(debarment.effectiveUntil).toLocaleDateString()}`
            )
        }
    }

    // Check Subscription Tier Monthly Bid Limit
    let userSubscription = null;
    if (req.user?._id) {
        userSubscription = await Subscription.findOne({ userId: req.user._id });
        if (userSubscription && userSubscription.status === "ACTIVE") {
            if (userSubscription.bidsUsedThisMonth >= userSubscription.monthlyBidLimit) {
                throw new ApiError(
                    402,
                    `Monthly Bid Submission Limit Exceeded (${userSubscription.bidsUsedThisMonth}/${userSubscription.monthlyBidLimit} bids used). Please upgrade your subscription plan under /subscription to submit additional proposals.`
                );
            }
        }
    }

    const tenderQuery = mongoose.isValidObjectId(tender_id)
        ? { $or: [{ _id: tender_id }, { tender_id }] }
        : { tender_id }
    const tender = await Tender.findOne(tenderQuery)
    if (!tender) {
        throw new ApiError(404, "Target tender not found")
    }

    let sanitizedDocs = []
    if (Array.isArray(documents)) {
        for (const doc of documents) {
            const rawId = typeof doc === "object" && doc !== null ? (doc.document_id || doc._id || doc.id) : doc
            if (rawId && mongoose.isValidObjectId(rawId)) {
                sanitizedDocs.push(rawId)
            } else if (typeof rawId === "string") {
                const foundDoc = await Document.findOne({ document_id: rawId })
                if (foundDoc) sanitizedDocs.push(foundDoc._id)
            }
        }
    }

    const mergedDeclared = {
        gstin: req.body.gstin || req.body.declared_attributes?.gstin || req.user?.gstin || "",
        pan: req.body.pan || req.body.declared_attributes?.pan || req.user?.pan_number || "",
        udyam_registration: req.body.udyam_registration || req.body.declared_attributes?.udyam_registration || "",
        annual_turnover: req.body.annual_turnover || req.body.declared_attributes?.annual_turnover || req.body.declared_attributes?.annual_turnover_inr || 0,
        annual_turnover_inr: req.body.annual_turnover || req.body.declared_attributes?.annual_turnover || req.body.declared_attributes?.annual_turnover_inr || 0,
        local_content_percent_claimed: req.body.make_in_india_pct ?? req.body.declared_attributes?.local_content_percent_claimed ?? 0,
        land_border_declaration: req.body.land_border_declaration !== undefined ? req.body.land_border_declaration : (req.body.declared_attributes?.land_border_declaration || false),
        company_name: req.body.company_name || req.user?.company_name || req.user?.name || "Bidder",
        ...(declared_attributes || {}),
    };

    const bid = await Bid.create({
        bidder_id: bidder_id || `BID-${Date.now()}`,
        company_name: mergedDeclared.company_name,
        gstin: mergedDeclared.gstin,
        pan: mergedDeclared.pan,
        tender_id: tender.tender_id || tender_id,
        tender: tender._id,
        bidder: req.user?._id,
        documents: sanitizedDocs,
        declared_attributes: mergedDeclared,
        status: "submitted"
    })

    if (sanitizedDocs.length > 0) {
        await Document.updateMany({ _id: { $in: sanitizedDocs } }, { $set: { bid: bid._id } })
    }

    tender.totalBidsReceived += 1
    await tender.save()

    // Increment subscription usage counter
    if (userSubscription) {
        userSubscription.bidsUsedThisMonth += 1;
        await userSubscription.save();
    }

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
    const bids = await Bid.find({ bidder: req.user._id }).populate("documents complianceReport tender").sort({ createdAt: -1 })
    return res.status(200).json(new ApiResponse(200, bids, "Bids retrieved successfully"))
})

const getBidsByTenderId = asyncHandler(async (req, res) => {
    const param = req.params.tender_id
    const query = mongoose.isValidObjectId(param)
        ? { $or: [{ tender: param }, { tender_id: param }] }
        : { tender_id: param }
    const bids = await Bid.find(query).populate("documents complianceReport bidder tender").sort({ createdAt: -1 })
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
