import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { Tender, AuditLog } from "../models/index.js"

const createTender = asyncHandler(async (req, res) => {
    const { tender_id, organization, issuer, title, department, description, full_text, category, emdAmount, bidStartDate, bidEndDate, eligibility_criteria, required_documents } = req.body

    const existingTender = await Tender.findOne({ tender_id })
    if (existingTender) {
        throw new ApiError(409, "Tender already exists with this ID")
    }

    const tender = await Tender.create({
        tender_id,
        organization,
        issuer,
        title,
        department,
        description,
        full_text,
        category,
        emdAmount,
        bidStartDate,
        bidEndDate,
        eligibility_criteria,
        required_documents,
        createdBy: req.user?._id,
        status: "published"
    })

    await AuditLog.create({
        actor: req.user?._id,
        action: "TENDER_CREATED",
        targetType: "Tender",
        targetId: tender._id
    })

    return res.status(201).json(new ApiResponse(201, tender, "Tender published successfully"))
})

const getAllTenders = asyncHandler(async (req, res) => {
    const { status } = req.query;
    const filter = {};
    if (status && status !== "all") {
        filter.status = status;
    }
    const tenders = await Tender.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(new ApiResponse(200, tenders, "Tenders fetched successfully"));
});

const getTenderById = asyncHandler(async (req, res) => {
    const param = req.params.tender_id
    const query = mongoose.isValidObjectId(param)
        ? { $or: [{ _id: param }, { tender_id: param }] }
        : { tender_id: param }
    const tender = await Tender.findOne(query)
    if (!tender) {
        throw new ApiError(404, "Tender not found")
    }
    return res.status(200).json(new ApiResponse(200, tender, "Tender details fetched"))
})

const closeTender = asyncHandler(async (req, res) => {
    const param = req.params.tender_id
    const query = mongoose.isValidObjectId(param)
        ? { $or: [{ _id: param }, { tender_id: param }] }
        : { tender_id: param }
    const tender = await Tender.findOneAndUpdate(
        query,
        { status: "closed" },
        { returnDocument: "after" }
    )
    if (!tender) {
        throw new ApiError(404, "Tender not found")
    }
    return res.status(200).json(new ApiResponse(200, tender, "Tender closed successfully"))
})

export {
    createTender,
    getAllTenders,
    getTenderById,
    closeTender
}