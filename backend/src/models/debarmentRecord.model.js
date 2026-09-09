import mongoose from "mongoose";

const debarmentRecordSchema = new mongoose.Schema(
    {
        vendorGstin: {
            type: String,
            required: true,
            trim: true,
            uppercase: true,
            index: true,
        },
        vendorName: {
            type: String,
            required: true,
            trim: true,
        },
        vendorEmail: {
            type: String,
            trim: true,
            lowercase: true,
        },
        debarmentCode: {
            type: String,
            enum: ["CODE_A", "CODE_B", "CODE_C", "CODE_D"],
            required: true,
        },
        gfrRuleCitation: {
            type: String,
            required: true,
            default: "GFR 151 Rules - Public Procurement Guidelines",
        },
        reason: {
            type: String,
            required: true,
        },
        durationMonths: {
            type: Number,
            required: true,
            default: 12,
        },
        effectiveFrom: {
            type: Date,
            required: true,
            default: Date.now,
        },
        effectiveUntil: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ["ACTIVE", "EXPIRED", "REVOKED"],
            default: "ACTIVE",
            index: true,
        },
        issuedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        issuedByName: {
            type: String,
            default: "Chief Vigilance Officer (CVO)",
        },
        escalationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "VigilanceEscalation",
        },
        decreeDocumentUrl: {
            type: String,
            default: "/documents/gfr-151-debarment-order.pdf",
        },
    },
    {
        timestamps: true,
    }
);

const DebarmentRecord = mongoose.model("DebarmentRecord", debarmentRecordSchema);

export default DebarmentRecord;
