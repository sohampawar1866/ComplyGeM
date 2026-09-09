import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false,
            index: true,
        },
        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
        },
        vendorGstin: {
            type: String,
            trim: true,
            uppercase: true,
        },
        tier: {
            type: String,
            enum: ["FREE_GOV", "BUSINESS", "ENTERPRISE"],
            default: "FREE_GOV",
        },
        billingCycle: {
            type: String,
            enum: ["MONTHLY", "ANNUAL"],
            default: "MONTHLY",
        },
        status: {
            type: String,
            enum: ["ACTIVE", "CANCELLED", "PAST_DUE"],
            default: "ACTIVE",
            index: true,
        },
        monthlyBidLimit: {
            type: Number,
            default: 3,
        },
        bidsUsedThisMonth: {
            type: Number,
            default: 0,
        },
        validFrom: {
            type: Date,
            default: Date.now,
        },
        validUntil: {
            type: Date,
            default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
        razorpaySubscriptionId: {
            type: String,
            default: null,
        },
        razorpayCustomerId: {
            type: String,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
