import mongoose from "mongoose"
import path from "path"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { Tender, AuditLog } from "../models/index.js"
import pythonBridgeService from "../services/pythonBridge.service.js"

const parseTenderDocument = asyncHandler(async (req, res) => {
    if (!req.file) {
        throw new ApiError(400, "Please upload a valid tender document (.pdf, .docx, .json)")
    }

    const filePath = req.file.path
    const isTendersFolder = req.file.destination && req.file.destination.includes("tenders")
    const relativeUrl = `/uploads/${isTendersFolder ? "tenders/" : ""}${path.basename(filePath)}`

    try {
        const parsed = await pythonBridgeService.parseTenderDocument(filePath)
        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    file_url: relativeUrl,
                    file_name: req.file.originalname,
                    file_size: req.file.size,
                    page_count: parsed.page_count || 1,
                    character_count: parsed.character_count || (parsed.full_text ? parsed.full_text.length : 0),
                    full_text: parsed.full_text || "",
                    auto_detected: parsed.auto_detected || {},
                    parsed_requirements: parsed.parsed_requirements || [],
                    suggested_required_documents: parsed.suggested_required_documents || [],
                },
                "Tender document parsed successfully"
            )
        )
    } catch (err) {
        throw new ApiError(500, `Failed to parse tender document: ${err.message}`)
    }
})

const createTender = asyncHandler(async (req, res) => {
    const {
        tender_id,
        tender_number,
        organization,
        issuer,
        title,
        department,
        description,
        full_text,
        tender_document_url,
        tender_document_name,
        tender_document_size,
        tender_document_pages,
        category,
        emdAmount,
        estimated_value,
        bidStartDate,
        bidEndDate,
        location,
        refinery_unit,
        min_turnover,
        min_make_in_india_pct,
        mse_preference,
        land_border_compliance,
        selected_legal_preset_ids,
        eligibility_criteria,
        required_documents,
        parsed_requirements
    } = req.body

    const effectiveTenderId = tender_id || tender_number || `CPCL/MR/2026/PROC/${Date.now().toString().substring(7)}`
    const existingTender = await Tender.findOne({
        $or: [{ tender_id: effectiveTenderId }, { tender_number: effectiveTenderId }]
    })
    if (existingTender) {
        throw new ApiError(409, "Tender already exists with this ID")
    }

    // Auto-synthesize eligibility_criteria if not explicitly provided or empty
    let finalCriteria = eligibility_criteria
    if (!finalCriteria || !Array.isArray(finalCriteria) || finalCriteria.length === 0) {
        finalCriteria = []
        if (min_turnover && Number(min_turnover) > 0) {
            finalCriteria.push({
                criterion_id: "CRIT_FIN_TURNOVER",
                field: "annual_turnover_inr",
                operator: ">=",
                value: Number(min_turnover),
                mandatory: true,
                note: `Minimum annual turnover requirement of INR ${min_turnover}`
            })
        }
        if (min_make_in_india_pct !== undefined && Number(min_make_in_india_pct) > 0) {
            finalCriteria.push({
                criterion_id: "CRIT_MII_PCT",
                field: "local_content_percent_claimed",
                operator: ">=",
                value: Number(min_make_in_india_pct),
                mandatory: false,
                note: `Make in India local content requirement of ${min_make_in_india_pct}%`
            })
        }
        if (land_border_compliance) {
            finalCriteria.push({
                criterion_id: "CRIT_LAND_BORDER",
                field: "land_border_declaration",
                operator: "==",
                value: true,
                mandatory: true,
                note: "Compliance with Rule 144(xi) Land Border Regulations"
            })
        }
    }

    const tender = await Tender.create({
        tender_id: effectiveTenderId,
        tender_number: tender_number || effectiveTenderId,
        organization: organization || "Chennai Petroleum Corporation Limited (CPCL)",
        issuer: issuer || req.user?.name || "Procurement Directorate",
        title,
        department: department || refinery_unit || "Procurement Directorate",
        description,
        full_text: full_text || description,
        tender_document_url: tender_document_url || undefined,
        tender_document_name: tender_document_name || undefined,
        tender_document_size: tender_document_size ? Number(tender_document_size) : 0,
        tender_document_pages: tender_document_pages ? Number(tender_document_pages) : 0,
        category,
        emdAmount: emdAmount || estimated_value || 0,
        estimated_value: estimated_value || emdAmount || 0,
        location: location || "Chennai, Tamil Nadu",
        refinery_unit: refinery_unit || department || "Procurement Directorate",
        min_turnover: min_turnover ? Number(min_turnover) : 0,
        min_make_in_india_pct: min_make_in_india_pct ? Number(min_make_in_india_pct) : 0,
        mse_preference: mse_preference !== undefined ? Boolean(mse_preference) : false,
        land_border_compliance: land_border_compliance !== undefined ? Boolean(land_border_compliance) : false,
        selected_legal_preset_ids: Array.isArray(selected_legal_preset_ids) ? selected_legal_preset_ids : [],
        bidStartDate: bidStartDate || new Date(),
        bidEndDate,
        eligibility_criteria: finalCriteria,
        parsed_requirements: parsed_requirements || [],
        required_documents: required_documents || [],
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
    parseTenderDocument,
    createTender,
    getAllTenders,
    getTenderById,
    closeTender
}