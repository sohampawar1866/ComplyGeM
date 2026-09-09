/**
 * seedDatabase.js
 * 
 * Seeds ComplyGeM MongoDB database with official SIH 2026 / CPCL Manali Refinery data:
 * - Procurement Officers & Admin users
 * - Verified Bidders (Apex Valves, Chennai Petro-Engineering)
 * - CPCL Refinery Tenders (Turnaround, Instrumentation, Alloy Piping)
 * - Sample Bid Dossiers with 3-Section Compliance Scorecards
 * - Simulated Government Registry Records (GSTN, Udyam, PAN, EPFO)
 * - Audit Trail Events
 */

import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import connectDB from "./index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
import {
    User,
    Tender,
    Bid,
    Document,
    ComplianceReport,
    GovRecord,
    AuditLog,
} from "../models/index.js";

export async function seedDatabase({ skipConnect = false } = {}) {
    if (!skipConnect) {
        console.log("[Seed] Connecting to MongoDB...");
        await connectDB();
    }

    console.log("[Seed] Cleaning existing collections...");
    try {
        await mongoose.connection.db.dropDatabase();
    } catch {
        await Promise.all([
            User.deleteMany({}),
            Tender.deleteMany({}),
            Bid.deleteMany({}),
            Document.deleteMany({}),
            ComplianceReport.deleteMany({}),
            GovRecord.deleteMany({}),
            AuditLog.deleteMany({}),
        ]);
    }

    console.log("[Seed] Creating default users...");

    const officer = await User.create({
        name: "Shri R. Venkatraman",
        email: "officer@cpcl.co.in",
        password: "password",
        role: "PROCUREMENT_OFFICER",
        officer_department: "Materials & Contracts Directorate",
        officer_designation: "Chief Manager (Procurement)",
        isVerified: true,
        isEmailVerified: true,
    });

    const officer2 = await User.create({
        name: "Shri Rajesh Kumar",
        email: "rajesh.kumar@cpcl.co.in",
        password: "password",
        role: "PROCUREMENT_OFFICER",
        officer_department: "Materials & Contracts Directorate",
        officer_designation: "DGM (Procurement)",
        isVerified: true,
        isEmailVerified: true,
    });

    const admin = await User.create({
        name: "Dr. K. Swaminathan",
        email: "admin@cpcl.co.in",
        password: "password",
        role: "ADMIN",
        officer_department: "Directorate of Vigilance & Integrity",
        officer_designation: "Chief Vigilance Officer (CVO)",
        isVerified: true,
        isEmailVerified: true,
    });

    const bidder1 = await User.create({
        name: "Anand Sundaram",
        companyName: "Apex Valves & Automation Ltd.",
        company_name: "Apex Valves & Automation Ltd.",
        email: "bidder@apexvalves.com",
        password: "password",
        role: "BIDDER",
        pan_number: "AAACA1234F",
        gstin: "33AAACA1234F1Z5",
        phone: "+91 98401 23456",
        isVerified: true,
        isEmailVerified: true,
    });

    const bidder2 = await User.create({
        name: "Vikram Malhotra",
        companyName: "Chennai Petro-Engineering Services Ltd.",
        company_name: "Chennai Petro-Engineering Services Ltd.",
        email: "bidder@chennai-infra.co.in",
        password: "password",
        role: "BIDDER",
        pan_number: "AABCC5678K",
        gstin: "33AABCC5678K1Z2",
        phone: "+91 98402 98765",
        isVerified: true,
        isEmailVerified: true,
    });

    console.log("[Seed] Creating authentic CPCL Refinery Tenders...");
    const tender1 = await Tender.create({
        tender_id: "CPCL/MR/2026/MECH/8842",
        title: "Annual Turnaround & Hydrocracker Maintenance - Manali Refinery Phase III",
        description: "Comprehensive mechanical overhaul, catalyst skimming, high-pressure exchanger tube bundle hydro-jetting, and turnaround inspection for Hydrocracker Unit (HCU) at CPCL Manali Refinery.",
        organization: "Chennai Petroleum Corporation Limited (CPCL)",
        department: "Mechanical Maintenance Directorate",
        category: "Mechanical & Turnaround",
        estimated_value_inr: 185000000,
        bidStartDate: new Date("2026-08-20T10:00:00Z"),
        bidEndDate: new Date("2026-09-25T17:00:00Z"),
        status: "published",
        createdBy: officer._id,
        totalBidsReceived: 2,
        required_documents: [
            "GST Registration Certificate (Active State GSTN)",
            "Permanent Account Number (PAN) Card",
            "Udyam Registration Certificate (if MSE)",
            "Audited Financial Statements (Last 3 FY with UDIN)",
            "Make in India Local Content Declaration (Class-I / II)",
            "Rule 144(xi) Land Border Sharing Compliance Undertaking",
            "Past Experience in Hydrocracker / Refinery Turnarounds",
        ],
        eligibility_criteria: [
            {
                criterion_id: "CRIT_TURNOVER",
                field: "annual_turnover_inr",
                operator: "gte",
                value: 50000000,
                description: "Minimum Average Annual Turnover of Rs. 5.0 Cr during last 3 FYs",
            },
            {
                criterion_id: "CRIT_MII",
                field: "local_content_percent_claimed",
                operator: "gte",
                value: 50,
                description: "Minimum 50% Local Content under Make in India policy (Class-I)",
            },
        ],
    });

    const tender2 = await Tender.create({
        tender_id: "CPCL/MR/2026/INST/7719",
        title: "Supply & Commissioning of Smart IoT Flowmeters and Online Emission Analyzers",
        description: "Turnkey procurement, installation, and cloud-integration of SIL-3 certified ultrasonic flare gas flowmeters and continuous emission monitoring systems (CEMS) as mandated by CPCB & TNPCB.",
        organization: "Chennai Petroleum Corporation Limited (CPCL)",
        department: "Instrumentation & Control Systems",
        category: "Instrumentation & IoT",
        estimated_value_inr: 42000000,
        bidStartDate: new Date("2026-08-22T09:00:00Z"),
        bidEndDate: new Date("2026-09-18T15:00:00Z"),
        status: "published",
        createdBy: officer._id,
        totalBidsReceived: 0,
        required_documents: [
            "GST Registration Certificate",
            "PAN Card",
            "OEM Authorization Certificate (MAF)",
            "PESO / CCOE Explosion-Proof Certification",
            "Make in India Declaration",
        ],
    });

    const tender3 = await Tender.create({
        tender_id: "CPCL/MR/2026/PIPE/9903",
        title: "ASTM A335 Grade P91 Alloy Steel High-Pressure Steam Piping Fabrication",
        description: "Shop fabrication, preheating, post-weld heat treatment (PWHT), and 100% radiographic examination of main steam piping for Captive Cogeneration Plant.",
        organization: "Chennai Petroleum Corporation Limited (CPCL)",
        department: "Piping & Civil Directorate",
        category: "Piping & Fabrication",
        estimated_value_inr: 78000000,
        bidStartDate: new Date("2026-08-15T11:00:00Z"),
        bidEndDate: new Date("2026-09-30T17:00:00Z"),
        status: "published",
        createdBy: officer._id,
        totalBidsReceived: 0,
        required_documents: [
            "GST Registration Certificate",
            "IBR Welder Qualifications (Form XIII)",
            "Audited Balance Sheets (3 Years)",
            "Rule 144(xi) Compliance Undertaking",
        ],
    });

    const tender4 = await Tender.create({
        tender_id: "CPCL/MR/2026/ELEC/6421",
        title: "11kV Substation Switchgear Automation & SCADA Upgradation",
        description: "Supply, testing, and retrofitting of numerical protection relays with IEC 61850 protocol for Refinery Electrical Distribution Substation #4.",
        organization: "Chennai Petroleum Corporation Limited (CPCL)",
        department: "Electrical Engineering Department",
        category: "Electrical & Automation",
        estimated_value_inr: 124000000,
        bidStartDate: new Date("2026-07-10T10:00:00Z"),
        bidEndDate: new Date("2026-08-10T17:00:00Z"),
        status: "closed",
        createdBy: officer._id,
        totalBidsReceived: 3,
    });

    const tender5 = await Tender.create({
        tender_id: "CPCL/MR/2026/SOLAR/4105",
        title: "5 MW Grid-Connected Rooftop & Ground-Mounted Solar PV Plant EPC Contract",
        description: "Turnkey design, engineering, supply, civil foundations, erection, testing, and 5-year comprehensive O&M for 5 MW grid-connected Solar Photovoltaic power system across CPCL Manali Refinery administrative buildings and raw water reservoir embankments under National Solar Mission.",
        organization: "Chennai Petroleum Corporation Limited (CPCL)",
        department: "Renewable Energy & Sustainability Directorate",
        category: "Civil Infrastructure",
        estimated_value_inr: 245000000,
        emdAmount: 4900000,
        bidStartDate: new Date("2026-09-01T09:00:00Z"),
        bidEndDate: new Date("2026-10-15T17:00:00Z"),
        status: "published",
        createdBy: officer._id,
        totalBidsReceived: 0,
        required_documents: [
            "GST Registration Certificate (Active State GSTN)",
            "Permanent Account Number (PAN) Card",
            "Udyam Registration Certificate (if MSE)",
            "Audited Financial Statements (Last 3 FY with UDIN)",
            "Make in India Local Content Declaration (Class-I / II)",
            "Rule 144(xi) Land Border Sharing Compliance Undertaking",
            "MNRE / TANGEDCO Grid Interconnection Authorization",
            "Past Experience in MW-Scale Solar Projects",
        ],
        eligibility_criteria: [
            {
                criterion_id: "CRIT_TURNOVER",
                field: "annual_turnover_inr",
                operator: "gte",
                value: 60000000,
                description: "Minimum Average Annual Turnover of Rs. 6.0 Cr during last 3 FYs",
            },
            {
                criterion_id: "CRIT_MII",
                field: "local_content_percent_claimed",
                operator: "gte",
                value: 50,
                description: "Minimum 50% Local Content under Make in India policy (Class-I)",
            },
        ],
    });

    const tender6 = await Tender.create({
        tender_id: "CPCL/MR/2026/CHEM/5280",
        title: "Supply of Advanced Catalytic Hydrodesulfurization (HDS) Extruded Catalysts",
        description: "Procurement and technical supervision for supply of 120 MT cobalt-molybdenum (CoMo) extruded hydrodesulfurization catalyst for Diesel Hydro-Treating (DHDT) Unit to produce ultra-low sulfur diesel complying with BS-VI specifications.",
        organization: "Chennai Petroleum Corporation Limited (CPCL)",
        department: "Chemicals & Catalysts Directorate",
        category: "Chemicals & Catalysts",
        estimated_value_inr: 162000000,
        emdAmount: 3240000,
        bidStartDate: new Date("2026-09-05T10:00:00Z"),
        bidEndDate: new Date("2026-10-20T15:00:00Z"),
        status: "published",
        createdBy: officer._id,
        totalBidsReceived: 0,
        required_documents: [
            "GST Registration Certificate (Active State GSTN)",
            "Permanent Account Number (PAN) Card",
            "Udyam Registration Certificate (if MSE)",
            "Audited Financial Statements (Last 3 FY with UDIN)",
            "Make in India Local Content Declaration (Class-I / II)",
            "Rule 144(xi) Land Border Sharing Compliance Undertaking",
            "OEM Quality & Technical Specification Compliance Certificate",
            "Certificate of Analysis (CoA) for Catalyst Physical & Chemical Properties",
        ],
        eligibility_criteria: [
            {
                criterion_id: "CRIT_TURNOVER",
                field: "annual_turnover_inr",
                operator: "gte",
                value: 40000000,
                description: "Minimum Average Annual Turnover of Rs. 4.0 Cr during last 3 FYs",
            },
            {
                criterion_id: "CRIT_MII",
                field: "local_content_percent_claimed",
                operator: "gte",
                value: 50,
                description: "Minimum 50% Local Content under Make in India policy (Class-I)",
            },
        ],
    });

    console.log("[Seed] Creating sample Bid 1 (Apex Valves)...");
    const bid1 = await Bid.create({
        bidder_id: "BID-APEX-01",
        bidder: bidder1._id,
        tender: tender1._id,
        tender_id: tender1.tender_id,
        declared_attributes: {
            is_msme: true,
            is_startup_india: false,
            annual_turnover_inr: 68000000,
            local_content_percent_claimed: 65,
            similar_work_experience_years: 8,
        },
        status: "verified",
        submittedAt: new Date("2026-09-01T14:30:00Z"),
    });

    console.log("[Seed] Creating Compliance Report 1 (Apex Valves - Score 88)...");
    const report1 = await ComplianceReport.create({
        bid: bid1._id,
        bidder_id: bid1.bidder_id,
        tender_id: tender1.tender_id,
        overallScore: 88,
        riskLevel: "Low",
        aiRecommendation: "Qualify",
        aiSummary: "Bidder demonstrates strong financial stability, valid statutory registrations, active MSME Udyam credentials, and Class-I 65% local content compliance.",
        metadata: {
            tender_id: tender1.tender_id,
            bidder_id: bid1.bidder_id,
            evaluator: "LangGraph Multi-Agent Architecture",
        },
        section_1_legal_requirements: {
            gst: { status: "PASS", declared: "33AAACA1234F1Z5", registry_status: "Active" },
            pan: { status: "PASS", declared: "AAACA1234F", registry_status: "Valid" },
            udyam: { status: "PASS", declared: "UDYAM-TN-03-0098765", enterprise_type: "Medium" },
            land_border: { status: "PASS", compliant: true },
        },
        section_2_additional_documents: {
            turnover: { required: 50000000, declared: 68000000, status: "PASS" },
            make_in_india: { required: 50, declared: 65, status: "PASS" },
        },
        section_3_final_summary: {
            overall_score: 88,
            risk_level: "Low",
            recommendation: "Qualify",
            mandatory_met: true,
        },
        finalDecision: "Pending",
    });

    bid1.complianceReport = report1._id;
    await bid1.save();

    console.log("[Seed] Creating sample Bid 2 (Chennai Petro-Eng - Score 64)...");
    const bid2 = await Bid.create({
        bidder_id: "BID-CPES-02",
        bidder: bidder2._id,
        tender: tender1._id,
        tender_id: tender1.tender_id,
        declared_attributes: {
            is_msme: false,
            annual_turnover_inr: 44000000,
            local_content_percent_claimed: 52,
            similar_work_experience_years: 4,
        },
        status: "under_review",
        submittedAt: new Date("2026-09-03T11:15:00Z"),
    });

    const report2 = await ComplianceReport.create({
        bid: bid2._id,
        bidder_id: bid2.bidder_id,
        tender_id: tender1.tender_id,
        overallScore: 64,
        riskLevel: "Medium",
        aiRecommendation: "Manual Review",
        aiSummary: "Turnover declared is Rs. 4.4 Cr vs required Rs. 5.0 Cr threshold. Minor discrepancy flagged in GST trade name. Officer manual review required.",
        metadata: {
            tender_id: tender1.tender_id,
            bidder_id: bid2.bidder_id,
        },
        section_1_legal_requirements: {
            gst: { status: "PARTIAL", declared: "33AABCC5678K1Z2", notes: "Trade name mismatch in registration certificate" },
            pan: { status: "PASS", declared: "AABCC5678K", registry_status: "Valid" },
        },
        section_2_additional_documents: {
            turnover: { required: 50000000, declared: 44000000, status: "FAIL" },
            make_in_india: { required: 50, declared: 52, status: "PASS" },
        },
        section_3_final_summary: {
            overall_score: 64,
            risk_level: "Medium",
            recommendation: "Manual Review",
            mandatory_met: false,
        },
        finalDecision: "Pending",
    });

    bid2.complianceReport = report2._id;
    await bid2.save();

    console.log("[Seed] Creating simulated Gov Registry records...");
    await GovRecord.create([
        {
            recordType: "GSTN",
            referenceNumber: "33AAACA1234F1Z5",
            status: "success",
            isValid: true,
            data: {
                legal_name: "Apex Valves & Automation Ltd.",
                gstin: "33AAACA1234F1Z5",
                status: "Active",
                registration_date: "2017-07-01",
                taxpayer_type: "Regular",
            },
        },
        {
            recordType: "PAN",
            referenceNumber: "AAACA1234F",
            status: "success",
            isValid: true,
            data: {
                name: "Apex Valves & Automation Ltd.",
                pan_number: "AAACA1234F",
                status: "VALID",
            },
        },
        {
            recordType: "UDYAM",
            referenceNumber: "UDYAM-TN-03-0098765",
            status: "success",
            isValid: true,
            data: {
                enterprise_name: "Apex Valves & Automation Ltd.",
                classification: "Medium",
                major_activity: "Manufacturing",
            },
        },
    ]);

    console.log("[Seed] Creating initial audit trail...");
    await AuditLog.create([
        {
            actor: officer._id,
            action: "TENDER_CREATED",
            targetType: "Tender",
            targetId: tender1._id,
            details: { tender_id: tender1.tender_id, title: tender1.title },
        },
        {
            actor: bidder1._id,
            action: "BID_SUBMITTED",
            targetType: "Bid",
            targetId: bid1._id,
            details: { bidder_id: bid1.bidder_id, tender_id: tender1.tender_id },
        },
        {
            action: "COMPLIANCE_EVALUATED",
            targetType: "ComplianceReport",
            targetId: report1._id,
            details: { score: 88, risk: "Low", recommendation: "Qualify" },
        },
    ]);

    console.log("==================================================================");
    console.log("  DATABASE SEEDING COMPLETE!                                      ");
    console.log("  • 4 Tenders created (3 Open, 1 Closed)                          ");
    console.log("  • Users created:                                                ");
    console.log("    - Manager: Shri R. Venkatraman (officer@cpcl.co.in / password) ");
    console.log("    - DGM:     Shri Rajesh Kumar   (rajesh.kumar@cpcl.co.in / password)");
    console.log("    - Admin:   Dr. K. Swaminathan  (admin@cpcl.co.in / password)   ");
    console.log("  • 2 Bids with 3-Section Compliance Reports (Score 88 & 64)      ");
    console.log("==================================================================");
}

// Auto-execute if run directly
if (process.argv[1]?.endsWith("seedDatabase.js")) {
    seedDatabase()
        .then(() => process.exit(0))
        .catch((err) => {
            console.error("[Seed Error]:", err);
            process.exit(1);
        });
}
