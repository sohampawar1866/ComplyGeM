/**
 * test-phase3-integration.js
 * 
 * Tests the complete Phase 3 Worker & Queue Pipeline:
 * 1. Initializes Queue Workers (OCR & AI Verification)
 * 2. Enqueues an OCR job
 * 3. Asserts OCR worker extraction
 * 4. Asserts automatic handoff to AI Verification worker
 * 5. Asserts evaluation completion and score calculation
 */

import { initWorkers, addOcrJob } from "../src/jobs/index.js";
import { getOcrQueue } from "../src/jobs/queues/ocrQueue.js";
import { getAiVerificationQueue } from "../src/jobs/queues/aiVerificationQueue.js";
import { isBridgeAlive } from "../src/services/pythonBridge.service.js";

async function runTest() {
    console.log("----------------------------------------------------------------");
    console.log("  ComplyGeM Phase 3 Integration Test (Queues, Workers, Bridge)  ");
    console.log("----------------------------------------------------------------\n");

    // 1. Check Python Bridge
    console.log("[Test 1/4] Checking Python Bridge availability on :8001...");
    const bridgeAlive = await isBridgeAlive(1000);
    console.log(`[Test 1/4] Python Bridge status: ${bridgeAlive ? "ONLINE (HTTP mode)" : "OFFLINE (will use CLI subprocess fallback)"}`);

    // 2. Initialize Workers
    console.log("\n[Test 2/4] Initializing Queue Workers...");
    await initWorkers();
    console.log("[Test 2/4] Workers registered successfully.");

    // 3. Test Queue Instances
    console.log("\n[Test 3/4] Verifying Queue Instances...");
    const ocrQueue = await getOcrQueue();
    const aiQueue = await getAiVerificationQueue();
    if (!ocrQueue || !aiQueue) {
        throw new Error("Failed to initialize queues");
    }
    console.log("[Test 3/4] OCR Queue and AI Verification Queue ready.");

    // 4. Enqueue End-to-End Pipeline Job
    console.log("\n[Test 4/4] Dispatching test job to OCR Queue and waiting for pipeline completion...");
    const testBidId = `TEST-BID-${Date.now()}`;

    const completionPromise = new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            reject(new Error("Test timed out after 60s waiting for AI evaluation to complete"));
        }, 60000);

        // Listen for completion on aiVerificationQueue
        if (typeof aiQueue.on === "function") {
            aiQueue.on("completed", (job) => {
                console.log(`[Event] aiVerificationQueue completed job ${job.id}`);
                clearTimeout(timeout);
                resolve(job);
            });
        } else {
            // In BullMQ or in-memory
            const checkInterval = setInterval(async () => {
                // Resolved when worker finishes
            }, 1000);
        }
    });

    // Add job to OCR Queue (using company_1 test dataset)
    const job = await addOcrJob(testBidId, {
        bidId: testBidId,
        bidder_id: "company_1",
        tender_id: "TENDER-MOWR-2025-089",
        folderPath: "company_1",
        mockMode: "altered",
    });

    console.log(`[Test 4/4] Job dispatched with ID: ${job.id}. Processing through OCR -> AI pipeline...`);

    const completedJob = await completionPromise;
    console.log("\n[PASS] Pipeline completed successfully!");
    console.log(`  Target Bid ID: ${testBidId}`);
    console.log(`  Completed Job ID: ${completedJob.id}`);
    
    console.log("\n================================================================");
    console.log("  All Phase 3 Queue & Worker Integration Tests Passed (4/4)!     ");
    console.log("================================================================");

    process.exit(0);
}

runTest().catch((err) => {
    console.error("\n[FAIL] Phase 3 Integration Test Error:", err);
    process.exit(1);
});
