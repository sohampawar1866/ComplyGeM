import mongoose from "mongoose";
import { PORTAL_TYPES } from "../constants.js";

const govRecordSchema = new mongoose.Schema(
    {
        recordType: {
            type: String,
            enum: PORTAL_TYPES,
            required: true,
            index: true,
        },
        referenceNumber: {
            type: String,
            required: true,
            index: true,
            trim: true,
        },
        status: {
            type: String,
            default: "success",
            trim: true,
        },
        retrieved_at: {
            type: Date,
            default: Date.now,
        },
        data: {
            type: mongoose.Schema.Types.Mixed,
            default: null,
        },
        isValid: {
            type: Boolean,
            default: true,
        },
        lastSyncedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Compound index for recordType + referenceNumber lookup
govRecordSchema.index({ recordType: 1, referenceNumber: 1 }, { unique: true });

const GovRecord = mongoose.model("GovRecord", govRecordSchema);

export default GovRecord;
