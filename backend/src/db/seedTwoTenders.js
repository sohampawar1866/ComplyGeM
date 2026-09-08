import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import connectDB from "./index.js";
import { User, Tender, AuditLog } from "../models/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

async function seedTwoTenders() {
    console.log("[Seed] Connecting to MongoDB...");
    await connectDB();

    let officer = await User.findOne({ email: "officer@cpcl.co.in" });
    if (!officer) {
        officer = await User.findOne({ role: "PROCUREMENT_OFFICER" });
    }

    const tendersData = [
        {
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
            createdBy: officer?._id,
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
        },
        {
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
            createdBy: officer?._id,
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
        },
    ];

    for (const tenderDoc of tendersData) {
        const existing = await Tender.findOne({ tender_id: tenderDoc.tender_id });
        if (existing) {
            console.log(`[Seed] Tender ${tenderDoc.tender_id} already exists, updating...`);
            await Tender.updateOne({ tender_id: tenderDoc.tender_id }, { $set: tenderDoc });
        } else {
            console.log(`[Seed] Creating new tender: ${tenderDoc.tender_id} - ${tenderDoc.title}`);
            const created = await Tender.create(tenderDoc);
            await AuditLog.create({
                actor: officer?._id,
                action: "TENDER_CREATED",
                targetType: "Tender",
                targetId: created._id,
                metadata: {
                    tender_id: created.tender_id,
                    title: created.title,
                    estimated_value_inr: created.estimated_value_inr,
                },
            });
        }
    }

    const totalCount = await Tender.countDocuments();
    console.log(`[Seed] Completed! Total tenders in database: ${totalCount}`);
    await mongoose.disconnect();
}

seedTwoTenders().catch((err) => {
    console.error("[Seed] Error:", err);
    process.exit(1);
});
