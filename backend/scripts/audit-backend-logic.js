/**
 * audit-backend-logic.js
 * 
 * Comprehensive sanity check of all backend components:
 * 1. Mongoose models and schema validations
 * 2. In-process HTTP route dispatch and middleware security verification
 * 3. Socket.io gateway functions
 * 4. Queue & Worker lifecycle (BullMQ / InMemory)
 * 5. Python Bridge dual-mode fallback
 */

import http from "http";
import { app } from "../src/app.js";
import * as models from "../src/models/index.js";
import { initWorkers } from "../src/jobs/index.js";
import { emitOcrProgress, emitComplianceReady, emitNewBid, emitBidStatusChanged } from "../src/sockets/socket.gateway.js";
import { isBridgeAlive } from "../src/services/pythonBridge.service.js";

async function audit() {
    console.log("==================================================================");
    console.log("             COMPLYGEM BACKEND LOGIC & SANITY AUDIT               ");
    console.log("==================================================================\n");

    let passCount = 0;
    let failCount = 0;

    function assert(desc, condition) {
        if (condition) {
            console.log(`  [PASS] ${desc}`);
            passCount++;
        } else {
            console.error(`  [FAIL] ${desc}`);
            failCount++;
        }
    }

    // 1. Models Audit
    console.log("[1/5] Checking Mongoose Models & Schemas...");
    const expectedModels = ["User", "Tender", "Bid", "Document", "ComplianceReport", "GovRecord", "AuditLog"];
    for (const modelName of expectedModels) {
        assert(`Model '${modelName}' is defined and exported`, !!models[modelName]);
    }

    const compReportPaths = models.ComplianceReport.schema.paths;
    assert("ComplianceReport has 'section_1_legal_requirements'", !!compReportPaths["section_1_legal_requirements"]);
    assert("ComplianceReport has 'section_2_additional_documents'", !!compReportPaths["section_2_additional_documents"]);
    assert("ComplianceReport has 'section_3_final_summary'", !!compReportPaths["section_3_final_summary"]);
    assert("ComplianceReport has 'metadata'", !!compReportPaths["metadata"]);
    assert("ComplianceReport has 'full_report'", !!compReportPaths["full_report"]);

    const docSchema = models.Document.schema;
    const chunkSubSchema = docSchema.paths["parsed_text_chunks"]?.schema;
    assert("Document schema has 'parsed_text_chunks.bounding_box'", !!(chunkSubSchema?.paths["bounding_box"] || docSchema.paths["parsed_text_chunks.bounding_box"]));
    assert("Document schema has 'extracted_fields'", !!docSchema.paths["extracted_fields"]);

    // 2. Direct In-Process HTTP Route & Security Audit
    console.log("\n[2/5] Testing In-Process Express Routes & JWT Security Enforcement...");
    
    function dispatch(method, url, headers = {}) {
        return new Promise((resolve) => {
            const req = new http.IncomingMessage();
            req.method = method;
            req.url = url;
            req.headers = { host: "localhost", ...headers };

            const res = new http.ServerResponse(req);
            let body = "";
            res.write = (chunk) => { body += chunk; return true; };
            res.end = (chunk) => {
                if (chunk) body += chunk;
                resolve({ status: res.statusCode, body });
            };

            app(req, res);
        });
    }

    const rootRes = await dispatch("GET", "/");
    assert("GET / returns HTTP 200", rootRes.status === 200);

    const healthRes = await dispatch("GET", "/api/v1/health");
    assert("GET /api/v1/health returns HTTP 200 with service health payload", healthRes.status === 200 && healthRes.body.includes("ComplyGeM Backend REST API"));

    const authMeRes = await dispatch("GET", "/api/v1/auth/me");
    assert("GET /api/v1/auth/me enforces JWT authentication (HTTP 401 Unauthorized)", authMeRes.status === 401);

    const bidsRes = await dispatch("GET", "/api/v1/bids/my-bids");
    assert("GET /api/v1/bids/my-bids enforces JWT authentication (HTTP 401 Unauthorized)", bidsRes.status === 401);

    const submitBidRes = await dispatch("POST", "/api/v1/bids/submit");
    assert("POST /api/v1/bids/submit enforces JWT authentication (HTTP 401 Unauthorized)", submitBidRes.status === 401);

    const complianceRes = await dispatch("GET", "/api/v1/compliance/report/dummy");
    assert("GET /api/v1/compliance/report/:id enforces JWT authentication (HTTP 401 Unauthorized)", complianceRes.status === 401);

    const adminRes = await dispatch("GET", "/api/v1/admin/shortlist/dummy");
    assert("GET /api/v1/admin/shortlist/:id enforces JWT authentication (HTTP 401 Unauthorized)", adminRes.status === 401);

    const dashboardRes = await dispatch("GET", "/api/v1/dashboard/admin");
    assert("GET /api/v1/dashboard/admin enforces JWT authentication (HTTP 401 Unauthorized)", dashboardRes.status === 401);

    const docUploadRes = await dispatch("POST", "/api/v1/documents/upload-files");
    assert("POST /api/v1/documents/upload-files enforces JWT authentication (HTTP 401 Unauthorized)", docUploadRes.status === 401);

    // 3. Socket.io Gateway Emitters Audit
    console.log("\n[3/5] Checking Socket.io Gateway & Emitter Helpers...");
    assert("emitOcrProgress is a callable function", typeof emitOcrProgress === "function");
    assert("emitComplianceReady is a callable function", typeof emitComplianceReady === "function");
    assert("emitNewBid is a callable function", typeof emitNewBid === "function");
    assert("emitBidStatusChanged is a callable function", typeof emitBidStatusChanged === "function");

    try {
        emitOcrProgress({ bidId: "test", progress: 50 });
        emitComplianceReady({ bidId: "test", score: 85 });
        emitNewBid({ bidId: "test" });
        emitBidStatusChanged({ bidId: "test", status: "verified" });
        assert("Socket emitter functions execute safely without crashing when socket is idle", true);
    } catch (err) {
        assert("Socket emitter functions threw unexpected error: " + err.message, false);
    }

    // 4. Background Queues & Workers Audit
    console.log("\n[4/5] Checking Queue & Worker Architecture...");
    try {
        await initWorkers();
        assert("Queue workers initialized without exception", true);
    } catch (workerErr) {
        assert("Queue workers failed to initialize: " + workerErr.message, false);
    }

    // 5. Python Bridge Service Audit
    console.log("\n[5/5] Checking Python Bridge Connection...");
    try {
        const alive = await isBridgeAlive(300);
        console.log(`  [INFO] Python Bridge HTTP Daemon status: ${alive ? "ONLINE (:8001)" : "OFFLINE (CLI fallback active)"}`);
        assert("isBridgeAlive() executed cleanly without throwing", true);
    } catch (bridgeErr) {
        assert("isBridgeAlive() threw error: " + bridgeErr.message, false);
    }

    console.log("\n==================================================================");
    console.log(`  AUDIT SUMMARY: ${passCount} PASSED, ${failCount} FAILED           `);
    console.log("==================================================================");

    if (failCount > 0) {
        process.exit(1);
    }
    process.exit(0);
}

audit().catch((err) => {
    console.error("[FATAL] Audit script error:", err);
    process.exit(1);
});
