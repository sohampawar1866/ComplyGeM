import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"
import { Document, AuditLog } from "../models/index.js"

const uploadDocument = asyncHandler(async (req, res) => {
    const { document_id, doc_type, filename, source_file, fileUrl, fileKey, bid } = req.body

    const existingDoc = await Document.findOne({ document_id })
    if (existingDoc) {
        throw new ApiError(409, "Document already exists with this ID")
    }

    const document = await Document.create({
        document_id,
        doc_type,
        filename,
        source_file,
        fileUrl,
        fileKey,
        bid,
        verificationStatus: "pending"
    })

    await AuditLog.create({
        actor: req.user?._id,
        action: "DOCUMENT_UPLOADED",
        targetType: "Document",
        targetId: document._id
    })

    return res.status(201).json(new ApiResponse(201, document, "Document uploaded successfully"))
})

const saveOcrExtraction = asyncHandler(async (req, res) => {
    const { document_id, pages, ocr_confidence, extracted_fields, parsed_text_chunks, ocrText } = req.body

    const document = await Document.findOne({ document_id })
    if (!document) {
        throw new ApiError(404, "Document not found")
    }

    document.pages = pages || document.pages
    document.ocr_confidence = ocr_confidence || document.ocr_confidence
    document.extracted_fields = extracted_fields || document.extracted_fields
    document.parsed_text_chunks = parsed_text_chunks || document.parsed_text_chunks
    document.ocrText = ocrText || document.ocrText

    await document.save()

    return res.status(200).json(new ApiResponse(200, document, "OCR extraction data saved"))
})

const getDocumentById = asyncHandler(async (req, res) => {
    const document = await Document.findOne({ document_id: req.params.document_id })
    if (!document) {
        throw new ApiError(404, "Document not found")
    }
    return res.status(200).json(new ApiResponse(200, document, "Document details retrieved"))
})

export {
    uploadDocument,
    saveOcrExtraction,
    getDocumentById
}
