import mongoose from "mongoose";
import { DOCUMENT_VERIFICATION_STATUSES } from "../constants.js";

const boundingBoxSchema = new mongoose.Schema(
    {
        x1: { type: Number, required: true },
        y1: { type: Number, required: true },
        x2: { type: Number, required: true },
        y2: { type: Number, required: true },
    },
    { _id: false }
);

const textChunkSchema = new mongoose.Schema(
    {
        chunk_id: {
            type: String,
            required: true,
            trim: true,
        },
        page: {
            type: Number,
            required: true,
        },
        text: {
            type: String,
            required: true,
        },
        bounding_box: boundingBoxSchema,
    },
    { _id: false }
);

const documentSchema = new mongoose.Schema(
    {
        document_id: {
            type: String,
            required: true,
            unique: true,
            index: true,
            trim: true,
        },
        doc_type: {
            type: String,
            required: true,
            trim: true,
        },
        filename: {
            type: String,
            trim: true,
        },
        source_file: {
            type: String,
            trim: true,
        },
        pages: {
            type: Number,
            default: 1,
        },
        ocr_confidence: {
            type: Number,
            min: 0,
            max: 1,
            default: 0,
        },
        extracted_fields: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        parsed_text_chunks: [textChunkSchema],
        bid: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Bid",
        },
        fileUrl: {
            type: String,
            trim: true,
        },
        fileKey: {
            type: String,
            trim: true,
        },
        ocrText: {
            type: String,
        },
        verificationStatus: {
            type: String,
            enum: DOCUMENT_VERIFICATION_STATUSES,
            default: "pending",
        },
        aiRemarks: {
            type: String,
            trim: true,
        },
        uploadedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

const Document = mongoose.model("Document", documentSchema);

export default Document;
