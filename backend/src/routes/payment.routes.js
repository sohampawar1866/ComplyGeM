import { Router } from "express";
import {
    createRazorpayOrder,
    verifyPayment,
    handleWebhook,
    getMySubscription,
    getMyInvoices,
    getAdminRevenueStats,
    seedPaymentDemoData,
} from "../controllers/payment.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Public / Webhook routes
router.route("/webhook").post(handleWebhook);
router.route("/seed-demo").post(seedPaymentDemoData);

// Public / Bidder status endpoints (unprotected / optional auth)
router.route("/my-subscription").get(getMySubscription);
router.route("/invoices").get(getMyInvoices);
router.route("/admin/revenue-stats").get(getAdminRevenueStats);

// Protected routes (Bidder / Payment)
router.route("/create-order").post(createRazorpayOrder);
router.route("/verify-payment").post(verifyPayment);

export default router;
