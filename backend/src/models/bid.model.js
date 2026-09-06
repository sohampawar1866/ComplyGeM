import mongoose from "mongoose";
import { BID_STATUSES } from "../constants.js";

const declaredAttributesSchema = new mongoose.Schema(
    {
        is_msme: {
            type: Boolean,
            default: false,
        },
        is_startup_india: {
            type: Boolean,
            default: false,
        },
        annual_turnover_inr: {
            type: Number,
            default: 0,
        },
        local_content_percent_claimed: {
            type: Number,
            default: 0,
        },
        similar_work_experience_years: {
            type: Number,
            default: 0,
        },
        custom_attributes: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
    },
    { _id: false }
);

const bidSchema = new mongoose.Schema(
    {
        bidder_id: {
            type: String,
            required: true,
            index: true,
            trim: true,
        },
        bidder: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        tender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Tender",
        },
        tender_id: {
            type: String,
            trim: true,
        },
        documents: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Document",
            },
        ],
        declared_attributes: {
            type: declaredAttributesSchema,
            default: () => ({}),
        },
        status: {
            type: String,
            enum: BID_STATUSES,
            default: "submitted",
        },
        complianceReport: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ComplianceReport",
        },
        submittedAt: {
            type: Date,
            default: Date.now,
        },
        version: {
            type: Number,
            default: 1,
        },
    },
    {
        timestamps: true,
    }
);

const Bid = mongoose.model("Bid", bidSchema);

export default Bid;
