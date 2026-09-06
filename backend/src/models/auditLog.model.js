import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        actor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        action: {
            type: String,
            required: true,
            trim: true,
        },
        targetType: {
            type: String,
            trim: true,
        },
        targetId: {
            type: mongoose.Schema.Types.ObjectId,
        },
        metadata: {
            type: mongoose.Schema.Types.Mixed,
        },
        ipAddress: {
            type: String,
            trim: true,
        },
        timestamp: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
