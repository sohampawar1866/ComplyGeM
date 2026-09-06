import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        type: {
            type: String,
            enum: [
                "NEW_TENDER",
                "BID_RECEIVED",
                "VERIFICATION_DONE",
                "SHORTLISTED",
                "TENDER_CLOSING",
            ],
            required: true,
        },
        message: {
            type: String,
            required: true,
            trim: true,
        },
        relatedId: {
            type: mongoose.Schema.Types.ObjectId,
        },
        isRead: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
