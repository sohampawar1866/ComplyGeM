import express from "express";
import {
    getAdminKPIs,
    getScoreHistogram,
    getRiskBreakdown,
    getFlaggedDocs,
    getBidderAnalytics,
} from "../controllers/analytics.controller.js";

const router = express.Router();

router.get("/admin/kpis", getAdminKPIs);
router.get("/admin/histogram", getScoreHistogram);
router.get("/admin/risk-breakdown", getRiskBreakdown);
router.get("/admin/flagged-docs", getFlaggedDocs);
router.get("/bidder/summary", getBidderAnalytics);

export default router;
