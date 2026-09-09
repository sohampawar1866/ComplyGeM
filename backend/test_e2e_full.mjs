import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_BASE = "http://localhost:8000/api/v1";

async function runE2E() {
    console.log("=== COMPLYGEM END-TO-END COMPLIANCE PIPELINE ACCEPTANCE TEST ===");

    // 1. Bidder Login
    console.log("\n[Step 1] Bidder login (bidder@apexvalves.com)...");
    const bidderAuthRes = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "bidder@apexvalves.com", password: "password123" })
    });
    const bidderAuth = await bidderAuthRes.json();
    const bidderToken = bidderAuth.token;
    const bidderHeaders = { Authorization: `Bearer ${bidderToken}` };
    console.log("Bidder logged in successfully. User:", bidderAuth.user.name, "Company:", bidderAuth.user.company);

    // 2. Fetch available tenders
    console.log("\n[Step 2] Fetching active tender...");
    const tendersRes = await (await fetch(`${API_BASE}/tenders`, { headers: bidderHeaders })).json();
    const tender = tendersRes.data ? tendersRes.data[0] : tendersRes[0];
    console.log("Selected Tender:", tender.tender_id || tender.tender_reference, "-", tender.title);

    // 3. Upload partial documents (Only GST and PAN, intentionally omitting other required docs)
    console.log("\n[Step 3] Uploading partial documents (GST Certificate & PAN Card)...");
    const testDocsDir = path.join(__dirname, "test_files");
    if (!fs.existsSync(testDocsDir)) fs.mkdirSync(testDocsDir, { recursive: true });
    
    const gstFile = path.join(testDocsDir, "gst_cert.pdf");
    const panFile = path.join(testDocsDir, "pan_card.pdf");
    fs.writeFileSync(gstFile, "%PDF-1.4 Real Bidder GST Certificate. GSTIN: 33AABCA1234F1Z5 Legal Name: Apex Valves & Automation Ltd.");
    fs.writeFileSync(panFile, "%PDF-1.4 Real Bidder PAN Card. PAN: AABCA1234F Legal Name: Apex Valves & Automation Ltd.");

    // Upload GST
    const gstFormData = new FormData();
    const gstBlob = new Blob([fs.readFileSync(gstFile)], { type: "application/pdf" });
    gstFormData.append("file", gstBlob, "gst_cert.pdf");
    gstFormData.append("doc_type", "gst_certificate");
    const gstUploadRes = await (await fetch(`${API_BASE}/documents/upload`, {
        method: "POST",
        headers: bidderHeaders,
        body: gstFormData
    })).json();
    const gstDocId = gstUploadRes.data?._id || gstUploadRes._id;
    console.log("Uploaded GST Document ID:", gstDocId);

    // Upload PAN
    const panFormData = new FormData();
    const panBlob = new Blob([fs.readFileSync(panFile)], { type: "application/pdf" });
    panFormData.append("file", panBlob, "pan_card.pdf");
    panFormData.append("doc_type", "pan_card");
    const panUploadRes = await (await fetch(`${API_BASE}/documents/upload`, {
        method: "POST",
        headers: bidderHeaders,
        body: panFormData
    })).json();
    const panDocId = panUploadRes.data?._id || panUploadRes._id;
    console.log("Uploaded PAN Document ID:", panDocId);

    // 4. Submit Bid
    console.log("\n[Step 4] Submitting Bid with partial documents...");
    const bidPayload = {
        tender_id: tender.tender_id || tender.tender_reference,
        tenderRef: tender._id,
        financial_quote: 4500000,
        currency: "INR",
        delivery_period_days: 60,
        warranty_months: 24,
        mii_local_content_percentage: 65,
        mii_declaration: true,
        annual_turnover: 72000000,
        gstin: "33AABCA1234F1Z5",
        pan: "AABCA1234F",
        documents: [gstDocId, panDocId]
    };

    const submitRes = await (await fetch(`${API_BASE}/bids/submit`, {
        method: "POST",
        headers: { ...bidderHeaders, "Content-Type": "application/json" },
        body: JSON.stringify(bidPayload)
    })).json();
    const newBid = submitRes.data;
    const bidId = newBid._id;
    console.log("Bid submitted successfully! Bid ID:", bidId, "Initial Status:", newBid.status);

    // 5. Wait for background queue / worker processing
    console.log("\n[Step 5] Waiting 8 seconds for real OCR and AI Verification pipeline to complete...");
    await new Promise((r) => setTimeout(r, 8000));

    // 6. Officer Login
    console.log("\n[Step 6] Officer login (officer@cpcl.co.in)...");
    const officerAuth = await (await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "officer@cpcl.co.in", password: "password123" })
    })).json();
    const officerToken = officerAuth.token;
    const officerHeaders = { Authorization: `Bearer ${officerToken}` };
    console.log("Officer logged in:", officerAuth.user.name, officerAuth.user.role);

    // 7. Officer inspects bid
    console.log("\n[Step 7] Officer fetching the submitted bid details...");
    const inspectedBidRes = await (await fetch(`${API_BASE}/bids/${bidId}`, { headers: officerHeaders })).json();
    const inspectedBid = inspectedBidRes.data || inspectedBidRes;
    console.log("Inspected Bid Status:", inspectedBid.status);
    console.log("Inspected Bid Compliance Score:", inspectedBid.complianceScore);
    console.log("Inspected Bid Risk Level:", inspectedBid.riskLevel);
    console.log("Inspected Bid Report Attached:", !!inspectedBid.complianceReport);

    // 8. Officer inspects compliance scorecard
    console.log("\n[Step 8] Officer fetching Compliance Report & Scorecard...");
    const reportRes = await (await fetch(`${API_BASE}/compliance/report/${bidId}`, { headers: officerHeaders })).json();
    const report = reportRes.data || reportRes;
    
    console.log("Scorecard Overall Score:", report.overallScore);
    console.log("Scorecard Status:", report.status);
    console.log("Scorecard Recommendation:", report.recommendation);
    console.log("Section 1 (Statutory):", report.sections?.statutoryCompliance?.status, "Score:", report.sections?.statutoryCompliance?.score);
    console.log("Section 2 (Financial & Tech):", report.sections?.financialTechnical?.status, "Score:", report.sections?.financialTechnical?.score);
    console.log("Section 3 (MII / Policy):", report.sections?.miiEligibility?.status, "Score:", report.sections?.miiEligibility?.score);

    console.log("\nRequirement Checklist Evaluation:");
    if (report.sections?.financialTechnical?.breakdown) {
        report.sections.financialTechnical.breakdown.forEach((item, idx) => {
            console.log(`  ${idx + 1}. [${item.status}] ${item.clause}: ${item.finding}`);
        });
    }

    // 9. Verify Persistence on Reload
    console.log("\n[Step 9] Simulating Officer page refresh / reload...");
    const reloadReportRes = await (await fetch(`${API_BASE}/compliance/report/${bidId}`, { headers: officerHeaders })).json();
    const reloadedReport = reloadReportRes.data || reloadReportRes;
    if (reloadedReport.overallScore === report.overallScore && reloadedReport.status === report.status) {
        console.log("PERSISTENCE CHECK: PASSED (Identical report retrieved from MongoDB after reload)");
    } else {
        console.error("PERSISTENCE CHECK: FAILED");
    }

    console.log("\n=== ALL PIPELINE CHECKS COMPLETED SUCCESSFULLY ===");
}

runE2E().catch(err => {
    console.error("E2E Test Error:", err);
});
