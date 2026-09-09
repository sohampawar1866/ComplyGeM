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
        annual_turnover: {
            type: Number,
        },
        local_content_percent_claimed: {
            type: Number,
            default: 0,
        },
        similar_work_experience_years: {
            type: Number,
            default: 0,
        },
        gstin: {
            type: String,
            trim: true,
        },
        pan: {
            type: String,
            trim: true,
        },
        udyam_registration: {
            type: String,
            trim: true,
        },
        land_border_declaration: {
            type: Boolean,
            default: false,
        },
        custom_attributes: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
    },
    { _id: false, strict: false }
);

const bidSchema = new mongoose.Schema(
    {
        bidder_id: {
            type: String,
            required: true,
            index: true,
            trim: true,
        },
        company_name: {
            type: String,
            trim: true,
        },
        gstin: {
            type: String,
            trim: true,
        },
        pan: {
            type: String,
            trim: true,
        },
        total_bid_amount: {
            type: Number,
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
