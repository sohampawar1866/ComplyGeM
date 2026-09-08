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

const seedDB = async () => {
    try {
        await connectDB()
        await GovRecord.deleteMany({})
        await GovRecord.insertMany(sampleRecords)
        console.log("GovRecords seeded successfully")
        process.exit(0)
    } catch (error) {
        console.error("Failed to seed GovRecords:", error)
        process.exit(1)
    }
}

seedDB()
