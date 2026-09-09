import mongoose from "mongoose";

const vigilanceEscalationSchema = new mongoose.Schema(
    {
        tenderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Tender",
            required: false,
        },
        bidId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Bid",
            required: false,
        },
        bidderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false,
        },
        vendorName: {
            type: String,
            required: true,
            trim: true,
        },
        vendorGstin: {
            type: String,
            required: true,
            trim: true,
            uppercase: true,
        },
        vendorEmail: {
            type: String,
            trim: true,
            lowercase: true,
        },
        escalatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false,
        },
        escalatedByName: {
            type: String,
            default: "Procurement Officer / System Auto-Flag",
        },
        triggerType: {
            type: String,
            enum: ["MANUAL_OFFICER", "AUTO_HIGH_RISK", "AUTO_RULE144_FAIL", "AUTO_FORGED_DOC"],
            default: "MANUAL_OFFICER",
        },
        reason: {
            type: String,
            required: true,
            trim: true,
        },
        status: {
            type: String,
            enum: ["ESCALATED", "SHOW_CAUSE_ISSUED", "FINAL_DECREE"],
            default: "ESCALATED",
        },
        severityCode: {
            type: String,
            enum: ["CODE_A", "CODE_B", "CODE_C", "CODE_D", null],
            default: null,
        },
        showCauseDetails: {
            noticeText: { type: String, default: "" },
            issuedAt: { type: Date, default: null },
            responseDeadline: { type: Date, default: null },
            bidderResponseText: { type: String, default: "" },
            bidderResponseAt: { type: Date, default: null },
            evidenceDocs: [{ type: String }],
        },
        finalDecree: {
            decreeType: {
                type: String,
                enum: ["DEBARRED", "CLEARED", "CAUTIONED", null],
                default: null,
            },
            decreeNotes: { type: String, default: "" },
            issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
            issuedByName: { type: String, default: "" },
            issuedAt: { type: Date, default: null },
            durationMonths: { type: Number, default: 0 },
        },
        auditTrail: [
            {
                action: { type: String, required: true },
                performedBy: { type: String, default: "System" },
                timestamp: { type: Date, default: Date.now },
                notes: { type: String, default: "" },
            },
        ],
    },
    {
        timestamps: true,
    }
);

const VigilanceEscalation = mongoose.model("VigilanceEscalation", vigilanceEscalationSchema);

export default VigilanceEscalation;
