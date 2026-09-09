import mongoose from "mongoose";
import {
    AI_RECOMMENDATIONS,
    FINAL_DECISIONS,
    RISK_LEVELS,
} from "../constants.js";
import { govApiVerificationSchema } from "./govApiVerification.model.js";

const documentCheckSchema = new mongoose.Schema(
    {
        docType: {
            type: String,
            required: true,
            trim: true,
        },
        status: {
            type: String,
            required: true,
            trim: true,
        },
        confidence: {
            type: Number,
            min: 0,
            max: 1,
            default: 1,
        },
        issues: [
            {
                type: String,
                trim: true,
            },
        ],
    },
    { _id: false }
);

const criteriaEvaluationSchema = new mongoose.Schema(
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
            required: true,
            trim: true,
        },
        required_value: {
            type: mongoose.Schema.Types.Mixed,
        },
        actual_value: {
            type: mongoose.Schema.Types.Mixed,
        },
        passed: {
            type: Boolean,
            required: true,
        },
        note: {
            type: String,
            trim: true,
        },
    },
    { _id: false }
);

const complianceReportSchema = new mongoose.Schema(
    {
        bid: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Bid",
        },
        bidder_id: {
            type: String,
            trim: true,
        },
        tender_id: {
            type: String,
            trim: true,
        },
        overallScore: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },
        riskLevel: {
            type: String,
            enum: RISK_LEVELS,
            required: true,
        },
        verifications: {
            type: mongoose.Schema.Types.Mixed,
            default: [],
        },
        documentChecks: {
            type: mongoose.Schema.Types.Mixed,
            default: [],
        },
        criteriaEvaluations: {
            type: mongoose.Schema.Types.Mixed,
            default: [],
        },
        aiSummary: {
            type: String,
        },
        aiRecommendation: {
            type: String,
            enum: AI_RECOMMENDATIONS,
        },
        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        section_1_legal_requirements: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        section_2_additional_documents: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        section_3_final_summary: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        full_report: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        finalDecision: {
            type: String,
            enum: FINAL_DECISIONS,
            default: "Pending",
        },
        officer_decision: {
            type: mongoose.Schema.Types.Mixed,
            default: null,
        },
        comments: {
            type: String,
            default: "",
        },
        decidedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        generatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

const ComplianceReport = mongoose.model(
    "ComplianceReport",
    complianceReportSchema
);

export default ComplianceReport;
