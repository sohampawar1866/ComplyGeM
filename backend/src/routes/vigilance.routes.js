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
import { verifyRole } from "../middlewares/role.middleware.js";

const router = Router();
const OFFICER_ROLES = ["PROCUREMENT_OFFICER", "ADMIN", "SUPERADMIN"];

// Public / Bidder check endpoint (unprotected / optional auth)
router.route("/debarment-status/:gstin").get(checkVendorDebarment);

// Seed endpoint for demo setup (restricted to Admin)
router.route("/seed-demo").post(verifyJWT, verifyRole("ADMIN", "SUPERADMIN"), seedVigilanceDemoData);

// Protected routes
router.route("/escalate").post(verifyJWT, escalateCase);
router.route("/escalations").get(verifyJWT, verifyRole(...OFFICER_ROLES), getEscalations);
router.route("/escalations/:id").get(verifyJWT, verifyRole(...OFFICER_ROLES), getEscalationById);
router.route("/escalations/:id/show-cause").post(verifyJWT, verifyRole(...OFFICER_ROLES), issueShowCauseNotice);
router.route("/escalations/:id/respond-show-cause").post(verifyJWT, respondToShowCause);
router.route("/escalations/:id/decree").post(verifyJWT, verifyRole(...OFFICER_ROLES), issueFinalDecree);
router.route("/debarments").get(verifyJWT, verifyRole(...OFFICER_ROLES), getDebarmentRegistry);

export default router;
