import express from "express";
import {
    getAdminKPIs,
    getScoreHistogram,
    getRiskBreakdown,
    getFlaggedDocs,
    getBidderAnalytics,
    getPlatformStats,
} from "../controllers/analytics.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { verifyRole } from "../middlewares/role.middleware.js";

const router = express.Router();
const OFFICER_ROLES = ["PROCUREMENT_OFFICER", "ADMIN", "SUPERADMIN"];

// Public platform overview stats
router.get("/platform-stats", getPlatformStats);

// Protected Admin Analytics
router.get("/admin/kpis", verifyJWT, verifyRole(...OFFICER_ROLES), getAdminKPIs);
router.get("/admin/histogram", verifyJWT, verifyRole(...OFFICER_ROLES), getScoreHistogram);
router.get("/admin/risk-breakdown", verifyJWT, verifyRole(...OFFICER_ROLES), getRiskBreakdown);
router.get("/admin/flagged-docs", verifyJWT, verifyRole(...OFFICER_ROLES), getFlaggedDocs);

// Bidder Analytics
router.get("/bidder/summary", verifyJWT, getBidderAnalytics);

export default router;
