import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import connectDB from "./index.js";
import { GovRecord } from "../models/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

const sampleRecords = [
    {
        recordType: "GSTN",
        referenceNumber: "27ABCDE1234F1Z5",
        status: "success",
        isValid: true,
        data: {
            legal_name: "CLAUDE FERNANDES",
            gstin: "27ABCDE1234F1Z5",
            return_filing_status: "regular",
            last_return_filed: "2026-08-20"
        }
    },
    {
        recordType: "GSTN",
        referenceNumber: "27AACCA1234A1Z5",
        status: "success",
        isValid: true,
        data: {
            legal_name: "ABC Infrastructure Private Limited",
            trade_name: "ABC Infra",
            gstin_status: "Active",
            registration_date: "2018-05-12",
            taxpayer_type: "Regular"
        }
    },
    {
        recordType: "UDYAM",
        referenceNumber: "UDYAM-KR-03-0012345",
        status: "success",
        isValid: true,
        data: {
            enterprise_name: "ABC Infrastructure Private Limited",
            classification: "Micro",
            major_activity: "Construction",
            date_of_commencement: "2019-01-15"
        }
    },
    {
        recordType: "PAN",
        referenceNumber: "ABCDE1234F",
        status: "success",
        isValid: true,
        data: {
            name: "Claude Fernandes",
            pan_number: "ABCDE1234F",
            date_of_birth: "1985-03-14",
            status: "VALID"
        }
    }
]

import fs from "fs";

function loadProfileRecords() {
    const records = [];
    const candidateDirs = [
        path.resolve(__dirname, "../../../profiles"),
        path.resolve(__dirname, "../../../SynthDoc/profiles")
    ];

    const typeMap = {
        gst: "GSTN",
        gst_verification: "GSTN",
        pan: "PAN",
        pan_verification: "PAN",
        udyam: "UDYAM",
        udyam_verification: "UDYAM",
        epfo: "EPFO",
        epfo_verification: "EPFO",
        esic: "ESIC",
        esic_verification: "ESIC",
        mca21: "MCA21",
        mca21_verification: "MCA21",
        blacklist: "BLACKLIST",
        debarment: "BLACKLIST",
        debarment_verification: "BLACKLIST",
        mca: "MCA21",
        mca_verification: "MCA21",
        income_tax: "PAN",
        income_tax_verification: "PAN",
        itr: "PAN",
        itr_verification: "PAN"
    };

    const seen = new Set();
    for (const cDir of candidateDirs) {
        if (!fs.existsSync(cDir)) continue;
        const folders = fs.readdirSync(cDir);
        for (const fld of folders) {
            const vFile = path.join(cDir, fld, "verification.json");
            if (fs.existsSync(vFile)) {
                try {
                    const parsed = JSON.parse(fs.readFileSync(vFile, "utf8"));
                    const verifs = parsed.verifications || [];
                    for (const v of verifs) {
                        const recType = typeMap[(v.type || "").toLowerCase()];
                        if (!recType) continue;
                        const refNum = (v.identifier || "").trim().toUpperCase();
                        const key = `${recType}:${refNum}`;
                        if (refNum && !seen.has(key)) {
                            seen.add(key);
                            records.push({
                                recordType: recType,
                                referenceNumber: refNum,
                                status: (v.status || "SUCCESS").toLowerCase() === "success" ? "success" : "flagged",
                                isValid: (v.status || "SUCCESS") === "SUCCESS",
                                data: v.api_response || v.data || {},
                                lastSyncedAt: new Date()
                            });
                        }
                    }
                } catch (e) {
                    console.warn(`Could not parse ${vFile}:`, e.message);
                }
            }
        }
    }
    return records;
}

const seedDB = async () => {
    try {
        await connectDB()
        await GovRecord.deleteMany({})
        const profileRecs = loadProfileRecords();
        const allRecords = [...sampleRecords, ...profileRecs];
        await GovRecord.insertMany(allRecords);
        console.log(`GovRecords seeded successfully (${allRecords.length} records, including ${profileRecs.length} from profiles)`);
        process.exit(0)
    } catch (error) {
        console.error("Failed to seed GovRecords:", error)
        process.exit(1)
    }
}

seedDB()
