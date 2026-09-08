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
    const id = req.params.document_id;
    let document = await Document.findOne({ document_id: id });
    if (!document && id && id.match(/^[0-9a-fA-F]{24}$/)) {
        document = await Document.findById(id);
    }
    if (!document) {
        throw new ApiError(404, "Document not found");
    }
    return res.status(200).json(new ApiResponse(200, document, "Document details retrieved successfully"));
});

const uploadDocumentFiles = asyncHandler(async (req, res) => {
    const files = req.files || [];
    if (!files.length) {
        throw new ApiError(400, "No files uploaded");
    }

    const { bidId, tenderId } = req.body;
    const createdDocs = [];

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const docId = `DOC-${Date.now()}-${i + 1}`;
        const ext = file.originalname.split(".").pop() || "";
        const baseName = file.originalname.toLowerCase();

        let docType = "general_document";
        if (baseName.includes("gst")) docType = "gst_certificate";
        else if (baseName.includes("pan")) docType = "pan_card";
        else if (baseName.includes("udyam")) docType = "udyam_certificate";
        else if (baseName.includes("cheque") || baseName.includes("bank")) docType = "bank_cheque";
        else if (baseName.includes("epfo")) docType = "epfo_certificate";
        else if (baseName.includes("esic")) docType = "esic_certificate";
        else if (baseName.includes("itr")) docType = "itr_acknowledgement";
        else if (baseName.includes("bis")) docType = "bis_license";
        else if (baseName.includes("mca") || baseName.includes("incorporation")) docType = "certificate_of_incorporation";
        else if (baseName.includes("mii") || baseName.includes("make_in_india")) docType = "mii_declaration";
        else if (baseName.includes("oem")) docType = "oem_authorization";

        const doc = await Document.create({
            document_id: docId,
            doc_type: docType,
            filename: file.originalname,
            source_file: file.path,
            fileUrl: `/uploads/${file.filename}`,
            fileKey: file.filename,
            bid: bidId || undefined,
            verificationStatus: "pending",
        });

        createdDocs.push(doc);
    }

    return res.status(201).json(new ApiResponse(201, createdDocs, `${createdDocs.length} files uploaded successfully`));
});

export {
    uploadDocument,
    saveOcrExtraction,
    getDocumentById,
    uploadDocumentFiles,
};
