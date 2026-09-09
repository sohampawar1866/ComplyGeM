import mongoose from "mongoose";

const paymentTransactionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        vendorGstin: {
            type: String,
            trim: true,
            uppercase: true,
        },
        orderId: {
            type: String,
            required: true,
            index: true,
        },
        paymentId: {
            type: String,
            default: null,
        },
        signature: {
            type: String,
            default: null,
        },
        amount: {
            type: Number,
            required: true,
        },
        currency: {
            type: String,
            default: "INR",
        },
        tier: {
            type: String,
            enum: ["FREE_GOV", "BUSINESS", "ENTERPRISE"],
            required: true,
        },
        billingCycle: {
            type: String,
            enum: ["MONTHLY", "ANNUAL"],
            default: "MONTHLY",
        },
        status: {
            type: String,
            enum: ["CREATED", "SUCCESS", "FAILED"],
            default: "CREATED",
            index: true,
        },
        gstBreakdown: {
            cgst: { type: Number, default: 0 },
            sgst: { type: Number, default: 0 },
            totalWithGst: { type: Number, default: 0 },
        },
        receiptNumber: {
            type: String,
            default: null,
        },
        invoiceUrl: {
            type: String,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const PaymentTransaction = mongoose.model("PaymentTransaction", paymentTransactionSchema);

export default PaymentTransaction;
