import {
    getAdminKPIsService,
    getScoreHistogramService,
    getRiskBreakdownService,
    getFlaggedDocBreakdownService,
    getBidderAnalyticsService,
} from "../services/analytics.service.js";

export const getAdminKPIs = async (req, res, next) => {
    try {
        const kpis = await getAdminKPIsService();
        res.status(200).json({ success: true, data: kpis });
    } catch (error) {
        next(error);
    }
};

export const getScoreHistogram = async (req, res, next) => {
    try {
        const { tenderId } = req.query;
        const histogram = await getScoreHistogramService(tenderId);
        res.status(200).json({ success: true, data: histogram });
    } catch (error) {
        next(error);
    }
};

export const getRiskBreakdown = async (req, res, next) => {
    try {
        const { tenderId } = req.query;
        const breakdown = await getRiskBreakdownService(tenderId);
        res.status(200).json({ success: true, data: breakdown });
    } catch (error) {
        next(error);
    }
};

export const getFlaggedDocs = async (req, res, next) => {
    try {
        const flagged = await getFlaggedDocBreakdownService();
        res.status(200).json({ success: true, data: flagged });
    } catch (error) {
        next(error);
    }
};

export const getBidderAnalytics = async (req, res, next) => {
    try {
        const bidderId = req.user?._id || req.query.bidderId;
        const analytics = await getBidderAnalyticsService(bidderId);
        res.status(200).json({ success: true, data: analytics });
    } catch (error) {
        next(error);
    }
};
