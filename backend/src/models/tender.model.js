import mongoose from "mongoose";
import { CRITERIA_OPERATORS, TENDER_STATUSES } from "../constants.js";

const eligibilityCriterionSchema = new mongoose.Schema(
    {
        criterion_id: {
            type: String,
            required: true,
            trim: true,
        },
        field: {
            type: String,
            required: true,
            trim: true,
        },
        operator: {
            type: String,
            enum: CRITERIA_OPERATORS,
            required: true,
        },
        value: {
            type: mongoose.Schema.Types.Mixed,
            required: true,
        },
        mandatory: {
            type: Boolean,
            default: true,
        },
        note: {
            type: String,
            trim: true,
        },
    },
    { _id: false }
);

const tenderSchema = new mongoose.Schema(
    {
        tender_id: {
            type: String,
            required: true,
            unique: true,
            index: true,
            trim: true,
        },
        tender_number: {
            type: String,
            trim: true,
            index: true,
        },
        location: {
            type: String,
            trim: true,
            default: "Chennai, Tamil Nadu",
        },
        refinery_unit: {
            type: String,
            trim: true,
        },
        estimated_value: {
            type: Number,
            default: 0,
        },
        min_turnover: {
            type: Number,
            default: 0,
        },
        min_make_in_india_pct: {
            type: Number,
            default: 0,
        },
        mse_preference: {
            type: Boolean,
            default: false,
        },
        land_border_compliance: {
            type: Boolean,
            default: false,
        },
        selected_legal_preset_ids: [
            {
                type: String,
                trim: true,
            },
        ],
        organization: {
            type: String,
            required: true,
            trim: true,
        },
        issuer: {
            type: String,
            trim: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        department: {
            type: String,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        full_text: {
            type: String,
        },
        tender_document_url: {
            type: String,
            trim: true,
        },
        tender_document_name: {
            type: String,
            trim: true,
        },
        tender_document_size: {
            type: Number,
            default: 0,
        },
        tender_document_pages: {
            type: Number,
            default: 0,
        },
        category: {
            type: String,
            trim: true,
        },
        emdAmount: {
            type: Number,
            default: 0,
        },
        bidStartDate: {
            type: Date,
        },
        bidEndDate: {
            type: Date,
        },
        status: {
            type: String,
            enum: TENDER_STATUSES,
            default: "draft",
        },
        eligibility_criteria: [eligibilityCriterionSchema],
        parsed_requirements: [
            {
                type: mongoose.Schema.Types.Mixed,
            },
        ],
        required_documents: [
            {
                type: String,
                trim: true,
            },
        ],
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        totalBidsReceived: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

const Tender = mongoose.model("Tender", tenderSchema);

export default Tender;
