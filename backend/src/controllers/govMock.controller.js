import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { GovRecord } from "../models/index.js"

const getGstnRecord = asyncHandler(async (req, res) => {
    const { gstin } = req.params
    const record = await GovRecord.findOne({ recordType: "GSTN", referenceNumber: gstin })

    if (!record) {
        return res.status(200).json(new ApiResponse(200, {
            status: "not_found",
            retrieved_at: new Date(),
            data: null
        }, "GSTN record not found"))
    }

    return res.status(200).json(new ApiResponse(200, {
        status: record.status,
        retrieved_at: record.retrieved_at,
        data: record.data
    }, "GSTN record fetched successfully"))
})

const getUdyamRecord = asyncHandler(async (req, res) => {
    const { udyamNo } = req.params
    const record = await GovRecord.findOne({ recordType: "UDYAM", referenceNumber: udyamNo })

    if (!record) {
        return res.status(200).json(new ApiResponse(200, {
            status: "not_found",
            retrieved_at: new Date(),
            data: null
        }, "Udyam record not found"))
    }

    return res.status(200).json(new ApiResponse(200, {
        status: record.status,
        retrieved_at: record.retrieved_at,
        data: record.data
    }, "Udyam record fetched successfully"))
})

const getPanRecord = asyncHandler(async (req, res) => {
    const { pan } = req.params
    const record = await GovRecord.findOne({ recordType: "PAN", referenceNumber: pan })

    if (!record) {
        return res.status(200).json(new ApiResponse(200, {
            status: "not_found",
            retrieved_at: new Date(),
            data: null
        }, "PAN record not found"))
    }

    return res.status(200).json(new ApiResponse(200, {
        status: record.status,
        retrieved_at: record.retrieved_at,
        data: record.data
    }, "PAN record fetched successfully"))
})

const createOrUpdateGovRecord = asyncHandler(async (req, res) => {
    const { recordType, referenceNumber, data, status, isValid } = req.body

    const record = await GovRecord.findOneAndUpdate(
        { recordType, referenceNumber },
        { recordType, referenceNumber, data, status: status || "success", isValid: isValid ?? true, lastSyncedAt: new Date() },
        { upsert: true, new: true }
    )

    return res.status(201).json(new ApiResponse(201, record, "GovRecord saved successfully"))
})

export {
    getGstnRecord,
    getUdyamRecord,
    getPanRecord,
    createOrUpdateGovRecord
}
