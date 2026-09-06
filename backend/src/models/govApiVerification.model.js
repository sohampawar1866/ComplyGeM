import mongoose from "mongoose";
import {
    DISCREPANCY_SEVERITIES,
    DISCREPANCY_TYPES,
    GOV_API_VERIFICATION_STATUSES,
} from "../constants.js";

export const discrepancySchema = new mongoose.Schema(
    {
        field: {
            type: String,
            trim: true,
        },
        bidder_declared: {
            type: mongoose.Schema.Types.Mixed,
        },
        api_returned: {
            type: mongoose.Schema.Types.Mixed,
        },
        discrepancy_type: {
            type: String,
            enum: DISCREPANCY_TYPES,
            default: "NONE",
        },
        severity: {
            type: String,
            enum: DISCREPANCY_SEVERITIES,
            default: "NONE",
        },
    },
    { _id: false }
);

export const govApiVerificationSchema = new mongoose.Schema(
    {
        verification_id: {
            type: String,
            required: true,
            unique: true,
            index: true,
            trim: true,
        },
        type: {
            type: String,
            required: true,
            trim: true,
        },
        api: {
            type: String,
            required: true,
            trim: true,
        },
        identifier: {
            type: String,
            required: true,
            trim: true,
        },
        status: {
            type: String,
            enum: GOV_API_VERIFICATION_STATUSES,
            default: "PENDING",
        },
        api_response: {
            type: mongoose.Schema.Types.Mixed,
            default: null,
        },
        discrepancy: {
            type: discrepancySchema,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const GovApiVerification = mongoose.model(
    "GovApiVerification",
    govApiVerificationSchema
);

export default GovApiVerification;
