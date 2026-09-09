import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { VigilanceEscalation, DebarmentRecord, AuditLog, User, Bid, Tender } from "../models/index.js";

/**
 * Escalate a bid/vendor to Vigilance/CVO
 * POST /api/v1/vigilance/escalate
 */
export const escalateCase = asyncHandler(async (req, res) => {
    const {
        tenderId,
        bidId,
        bidderId,
        vendorName,
        vendorGstin,
        vendorEmail,
        triggerType,
        reason,
    } = req.body;

    if (!vendorName || !vendorGstin || !reason) {
        throw new ApiError(400, "Vendor name, GSTIN, and escalation reason are required");
    }

    const escalation = await VigilanceEscalation.create({
        tenderId: mongoose.isValidObjectId(tenderId) ? tenderId : null,
        bidId: mongoose.isValidObjectId(bidId) ? bidId : null,
        bidderId: mongoose.isValidObjectId(bidderId) ? bidderId : req.user?._id || null,
        vendorName,
        vendorGstin: vendorGstin.toUpperCase(),
        vendorEmail: vendorEmail || req.user?.email || "vendor@supplier.co.in",
        escalatedBy: req.user?._id || null,
        escalatedByName: req.user?.name || "Procurement Officer",
        triggerType: triggerType || "MANUAL_OFFICER",
        reason,
        status: "ESCALATED",
        auditTrail: [
            {
                action: "CASE_ESCALATED",
                performedBy: req.user?.name || "Procurement Officer",
                notes: `Dossier opened. Trigger: ${triggerType || "MANUAL_OFFICER"}. Reason: ${reason}`,
            },
        ],
    });

    await AuditLog.create({
        actor: req.user?._id,
        action: "VIGILANCE_ESCALATED",
        targetType: "VigilanceEscalation",
        targetId: escalation._id,
        metadata: { vendorGstin, triggerType, reason },
    });

    return res
        .status(201)
        .json(new ApiResponse(201, escalation, "Dossier successfully escalated to Vigilance / CVO queue"));
});

/**
 * Get all vigilance escalations with filters
 * GET /api/v1/vigilance/escalations
 */
export const getEscalations = asyncHandler(async (req, res) => {
    const { status, triggerType, search } = req.query;

    const query = {};

    if (status) query.status = status;
    if (triggerType) query.triggerType = triggerType;
    if (search) {
        query.$or = [
            { vendorName: { $regex: search, $options: "i" } },
            { vendorGstin: { $regex: search, $options: "i" } },
            { reason: { $regex: search, $options: "i" } },
        ];
    }

    const escalations = await VigilanceEscalation.find(query)
        .sort({ createdAt: -1 })
        .populate("tenderId", "title tender_id tender_number")
        .populate("bidId", "bidder_id total_bid_amount status");

    return res
        .status(200)
        .json(new ApiResponse(200, escalations, "Vigilance escalations fetched successfully"));
});

/**
 * Get single escalation by ID
 * GET /api/v1/vigilance/escalations/:id
 */
export const getEscalationById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid escalation ID");
    }

    const escalation = await VigilanceEscalation.findById(id)
        .populate("tenderId")
        .populate("bidId")
        .populate("bidderId", "name email company_name gstin");

    if (!escalation) {
        throw new ApiError(404, "Escalation dossier not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, escalation, "Escalation dossier details fetched"));
});

/**
 * Issue Show Cause Notice (Sets 7-day response deadline under GFR 151)
 * POST /api/v1/vigilance/escalations/:id/show-cause
 */
export const issueShowCauseNotice = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { noticeText, evidenceDocs } = req.body;

    if (!noticeText) {
        throw new ApiError(400, "Notice text is required to issue a Show Cause Notice");
    }

    const escalation = await VigilanceEscalation.findById(id);
    if (!escalation) {
        throw new ApiError(404, "Escalation dossier not found");
    }

    const now = new Date();
    const deadline = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 Days window

    escalation.status = "SHOW_CAUSE_ISSUED";
    escalation.showCauseDetails = {
        noticeText,
        issuedAt: now,
        responseDeadline: deadline,
        bidderResponseText: escalation.showCauseDetails?.bidderResponseText || "",
        bidderResponseAt: escalation.showCauseDetails?.bidderResponseAt || null,
        evidenceDocs: Array.isArray(evidenceDocs) ? evidenceDocs : [],
    };

    escalation.auditTrail.push({
        action: "SHOW_CAUSE_ISSUED",
        performedBy: req.user?.name || "Chief Vigilance Officer (CVO)",
        timestamp: now,
        notes: `Official Show Cause Notice issued. Mandatory 7-day response window set until ${deadline.toISOString().split("T")[0]}`,
    });

    await escalation.save();

    await AuditLog.create({
        actor: req.user?._id,
        action: "SHOW_CAUSE_ISSUED",
        targetType: "VigilanceEscalation",
        targetId: escalation._id,
        metadata: { deadline, vendorGstin: escalation.vendorGstin },
    });

    return res
        .status(200)
        .json(new ApiResponse(200, escalation, "Show Cause Notice issued with 7-day response deadline"));
});

/**
 * Bidder responds to Show Cause Notice
 * POST /api/v1/vigilance/escalations/:id/respond-show-cause
 */
export const respondToShowCause = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { responseText, evidenceDocs } = req.body;

    if (!responseText) {
        throw new ApiError(400, "Explanation response text is required");
    }

    const escalation = await VigilanceEscalation.findById(id);
    if (!escalation) {
        throw new ApiError(404, "Escalation dossier not found");
    }

    if (escalation.status !== "SHOW_CAUSE_ISSUED") {
        throw new ApiError(400, "No active Show Cause Notice open for response on this dossier");
    }

    const now = new Date();
    escalation.showCauseDetails.bidderResponseText = responseText;
    escalation.showCauseDetails.bidderResponseAt = now;
    if (Array.isArray(evidenceDocs) && evidenceDocs.length > 0) {
        escalation.showCauseDetails.evidenceDocs = [
            ...escalation.showCauseDetails.evidenceDocs,
            ...evidenceDocs,
        ];
    }

    escalation.auditTrail.push({
        action: "BIDDER_RESPONSE_SUBMITTED",
        performedBy: req.user?.name || escalation.vendorName,
        timestamp: now,
        notes: `Bidder submitted formal response and supporting documentation.`,
    });

    await escalation.save();

    return res
        .status(200)
        .json(new ApiResponse(200, escalation, "Response to Show Cause Notice recorded successfully"));
});

/**
 * Issue Final CVO Decree (Debarment under GFR 151, Clearance, or Caution)
 * POST /api/v1/vigilance/escalations/:id/decree
 */
export const issueFinalDecree = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { decreeType, severityCode, decreeNotes, durationMonthsOverride } = req.body;

    if (!decreeType || !["DEBARRED", "CLEARED", "CAUTIONED"].includes(decreeType)) {
        throw new ApiError(400, "Valid decree type (DEBARRED, CLEARED, CAUTIONED) is required");
    }

    const escalation = await VigilanceEscalation.findById(id);
    if (!escalation) {
        throw new ApiError(404, "Escalation dossier not found");
    }

    const now = new Date();
    let duration = 0;
    let citation = "GFR 151 Rules - Public Procurement Guidelines";

    if (decreeType === "DEBARRED") {
        if (!severityCode || !["CODE_A", "CODE_B", "CODE_C", "CODE_D"].includes(severityCode)) {
            throw new ApiError(400, "Severity Code (CODE_A, CODE_B, CODE_C, CODE_D) is required for debarment");
        }

        // Determine default duration based on GFR 151 severity codes
        switch (severityCode) {
            case "CODE_A":
                duration = 24; // 2 Years for Forgery/Fraud
                citation = "GFR 151(i) - Forged / Fraudulent Document Submission";
                break;
            case "CODE_B":
                duration = 12; // 1 Year for Make-in-India false declaration
                citation = "GFR 151(ii) - False Declaration of Local Content / Class-I Preference";
                break;
            case "CODE_C":
                duration = 36; // 3 Years for Land Border Rule 144(xi) violation
                citation = "GFR 151(iii) - Non-Disclosure of Land Border Sharing / Rule 144(xi)";
                break;
            case "CODE_D":
                duration = 0; // Caution / Warning
                citation = "GFR 151(iv) - Minor Technical Discrepancy (Caution Notice)";
                break;
        }

        if (durationMonthsOverride !== undefined) {
            duration = Number(durationMonthsOverride);
        }
    }

    escalation.status = "FINAL_DECREE";
    escalation.severityCode = severityCode || null;
    escalation.finalDecree = {
        decreeType,
        decreeNotes: decreeNotes || "Final Decree issued by Chief Vigilance Officer.",
        issuedBy: req.user?._id || null,
        issuedByName: req.user?.name || "Chief Vigilance Officer (CVO)",
        issuedAt: now,
        durationMonths: duration,
    };

    escalation.auditTrail.push({
        action: `FINAL_DECREE_${decreeType}`,
        performedBy: req.user?.name || "Chief Vigilance Officer (CVO)",
        timestamp: now,
        notes: `Final Decree executed: ${decreeType}. Severity Code: ${severityCode || "N/A"}. Duration: ${duration} months.`,
    });

    await escalation.save();

    let debarmentRecord = null;

    // If debarment decree, create active DebarmentRecord
    if (decreeType === "DEBARRED" && duration > 0) {
        const effectiveUntil = new Date(now.getTime() + duration * 30 * 24 * 60 * 60 * 1000);

        debarmentRecord = await DebarmentRecord.create({
            vendorGstin: escalation.vendorGstin,
            vendorName: escalation.vendorName,
            vendorEmail: escalation.vendorEmail,
            debarmentCode: severityCode,
            gfrRuleCitation: citation,
            reason: decreeNotes || escalation.reason,
            durationMonths: duration,
            effectiveFrom: now,
            effectiveUntil,
            status: "ACTIVE",
            issuedBy: req.user?._id || null,
            issuedByName: req.user?.name || "Chief Vigilance Officer (CVO)",
            escalationId: escalation._id,
        });

        await AuditLog.create({
            actor: req.user?._id,
            action: "DEBARMENT_RECORD_CREATED",
            targetType: "DebarmentRecord",
            targetId: debarmentRecord._id,
            metadata: { vendorGstin: escalation.vendorGstin, severityCode, effectiveUntil },
        });
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            { escalation, debarmentRecord },
            `Final decree executed: Vendor ${decreeType}`
        )
    );
});

/**
 * Get active & historical GFR 151 Debarment Registry
 * GET /api/v1/vigilance/debarments
 */
export const getDebarmentRegistry = asyncHandler(async (req, res) => {
    const { status, search } = req.query;

    const query = {};
    if (status) query.status = status;
    if (search) {
        query.$or = [
            { vendorName: { $regex: search, $options: "i" } },
            { vendorGstin: { $regex: search, $options: "i" } },
            { gfrRuleCitation: { $regex: search, $options: "i" } },
        ];
    }

    const records = await DebarmentRecord.find(query).sort({ effectiveFrom: -1 });

    return res
        .status(200)
        .json(new ApiResponse(200, records, "Debarment registry retrieved successfully"));
});

/**
 * Public/Bidder status check for debarment banner & proposal hard block
 * GET /api/v1/vigilance/debarment-status/:gstin
 */
export const checkVendorDebarment = asyncHandler(async (req, res) => {
    const { gstin } = req.params;
    if (!gstin) {
        throw new ApiError(400, "Vendor GSTIN is required");
    }

    const cleanGstin = gstin.trim().toUpperCase();

    // Check for active debarment
    const activeDebarment = await DebarmentRecord.findOne({
        vendorGstin: cleanGstin,
        status: "ACTIVE",
        effectiveUntil: { $gt: new Date() },
    });

    // Check for open Show Cause Notice
    const activeShowCause = await VigilanceEscalation.find({
        vendorGstin: cleanGstin,
        status: "SHOW_CAUSE_ISSUED",
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                isDebarred: !!activeDebarment,
                debarmentRecord: activeDebarment || null,
                showCauseNotices: activeShowCause || [],
            },
            "Vendor debarment status checked"
        )
    );
});

/**
 * Seed initial demo data for Vigilance & Debarment Console
 * POST /api/v1/vigilance/seed-demo
 */
export const seedVigilanceDemoData = asyncHandler(async (req, res) => {
    // Check if demo data already exists
    const existingEscalations = await VigilanceEscalation.countDocuments();
    if (existingEscalations > 0 && !req.query.force) {
        return res
            .status(200)
            .json(new ApiResponse(200, null, "Demo vigilance data already populated"));
    }

    const now = new Date();
    const deadline1 = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);

    // 1. Active Code C Debarment (Rule 144xi violation - Land Border)
    const debarment1 = await DebarmentRecord.create({
        vendorGstin: "27AABCU9603R1ZM",
        vendorName: "Apex GeoTech Solutions Pvt Ltd",
        vendorEmail: "compliance@apexgeotech.in",
        debarmentCode: "CODE_C",
        gfrRuleCitation: "GFR 151(iii) - Non-Disclosure of Land Border Sharing / Rule 144(xi)",
        reason: "Failed to declare beneficial ownership tie to land-border country under Rule 144(xi). Automated cross-check flagged discrepancy.",
        durationMonths: 36,
        effectiveFrom: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
        effectiveUntil: new Date(now.getTime() + (36 * 30 - 30) * 24 * 60 * 60 * 1000),
        status: "ACTIVE",
        issuedByName: "Chief Vigilance Officer (CPCL)",
    });

    // 2. Pending Show Cause Notice (Forged Document Suspect)
    const escalation1 = await VigilanceEscalation.create({
        vendorName: "Bharat ElectroCorp Ltd",
        vendorGstin: "07AAACB1234F1Z1",
        vendorEmail: "legal@bharatelectro.com",
        triggerType: "AUTO_FORGED_DOC",
        reason: "Mismatch in EPFO challan TRRN verification seal and altered PDF font layer.",
        status: "SHOW_CAUSE_ISSUED",
        showCauseDetails: {
            noticeText: "Notice is hereby issued under GFR Rule 151 regarding suspected document tampering in EPFO clearance certificate submitted against Tender CPCL/2026/MECH/8821. Provide original digital signed certificate within 7 days.",
            issuedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
            responseDeadline: deadline1,
            bidderResponseText: "",
            evidenceDocs: ["/uploads/epfo_altered_scan_8821.pdf"],
        },
        auditTrail: [
            {
                action: "AUTO_TRIGGER_ESCALATED",
                performedBy: "ComplyGeM AI Fraud Engine",
                timestamp: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
                notes: "Font layer alteration detected on EPFO certificate.",
            },
            {
                action: "SHOW_CAUSE_ISSUED",
                performedBy: "Chief Vigilance Officer (CPCL)",
                timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
                notes: "Show cause notice dispatched to bidder email.",
            },
        ],
    });

    // 3. New Manual Escalation from Officer
    const escalation2 = await VigilanceEscalation.create({
        vendorName: "Indus Valves & Pipeline Components",
        vendorGstin: "33AAACI9988K1Z5",
        vendorEmail: "info@indusvalves.co.in",
        triggerType: "MANUAL_OFFICER",
        reason: "Procurement Officer inspection flagged Class-I Local Content certificate discrepancy during physical sample verification.",
        status: "ESCALATED",
        auditTrail: [
            {
                action: "MANUAL_ESCALATED",
                performedBy: "Officer Rajesh Kumar (CPCL)",
                timestamp: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
                notes: "Local content claim of 85% contradicted by imported sub-assembly markings.",
            },
        ],
    });

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                { debarment1, escalation1, escalation2 },
                "Demo vigilance escalations and GFR 151 debarments seeded successfully"
            )
        );
});
