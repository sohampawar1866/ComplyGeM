import { Router } from "express";
import {
    escalateCase,
    getEscalations,
    getEscalationById,
    issueShowCauseNotice,
    respondToShowCause,
    issueFinalDecree,
    getDebarmentRegistry,
    checkVendorDebarment,
    seedVigilanceDemoData,
} from "../controllers/vigilance.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Public / Bidder check endpoint (unprotected / optional auth)
router.route("/debarment-status/:gstin").get(checkVendorDebarment);

// Seed endpoint for demo setup
router.route("/seed-demo").post(seedVigilanceDemoData);

// Protected routes (Officers / CVO / Bidders)
router.route("/escalate").post(verifyJWT, escalateCase);
router.route("/escalations").get(verifyJWT, getEscalations);
router.route("/escalations/:id").get(verifyJWT, getEscalationById);
router.route("/escalations/:id/show-cause").post(verifyJWT, issueShowCauseNotice);
router.route("/escalations/:id/respond-show-cause").post(verifyJWT, respondToShowCause);
router.route("/escalations/:id/decree").post(verifyJWT, issueFinalDecree);
router.route("/debarments").get(verifyJWT, getDebarmentRegistry);

export default router;
