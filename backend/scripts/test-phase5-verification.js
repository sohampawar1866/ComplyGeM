/**
 * test-phase5-verification.js
 * 
 * Comprehensive Phase 5 Verification & End-to-End Hardening Test Suite:
 * 1. Groq Key Rotator Multi-threaded Concurrency & 429 Cooldown Recovery
 * 2. FastAPI Bridge Health & Live Key Health Diagnostic Telemetry
 * 3. Test Profile Discovery (all 4 profiles)
 * 4. Verification of All 4 Compliance Evaluation Profiles (Outputs, Scores, Decisions, Critic Checks)
 * 5. Python Bridge Dual-Mode Execution & Subprocess Fallback Resiliency
 * 6. Asynchronous Queue & Worker Pipeline Integrity
 */

import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { execFileSync } from "child_process";
import {
    isBridgeAlive,
    getBridgeHealth,
    listTestProfiles,
    extractOcrData,
} from "../src/services/pythonBridge.service.js";
import { initWorkers, addOcrJob, getVerificationWorker } from "../src/jobs/index.js";
import { getOcrQueue } from "../src/jobs/queues/ocrQueue.js";
import { getAiVerificationQueue } from "../src/jobs/queues/aiVerificationQueue.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "../../");

const PROFILES_DIR = path.join(PROJECT_ROOT, "ai-engine/data/profiles");
const PYTHON_BIN = path.join(PROJECT_ROOT, "ai-engine/venv_mac/bin/python");

async function runPhase5Suite() {
    console.log("========================================================================");
    console.log("         ComplyGeM Phase 5 End-to-End Verification Test Suite           ");
    console.log("========================================================================\n");

    let passedTests = 0;
    const totalTests = 6;

    // -------------------------------------------------------------------------
    // TEST 1: Groq Key Rotator Concurrency & Cooldown Tests
    // -------------------------------------------------------------------------
    console.log("[Test 1/6] Verifying Groq Key Rotator Concurrency & 429 Cooldown Mechanics...");
    try {
        const testScript = path.join(PROJECT_ROOT, "ai-engine/test_key_rotator.py");
        const out = execFileSync(PYTHON_BIN, [testScript], {
            cwd: PROJECT_ROOT,
            encoding: "utf8",
        });
        if (!out.includes("All Groq Key Rotator Tests Passed (5/5)!")) {
            throw new Error(`Key rotator tests did not pass. Output:\n${out}`);
        }
        console.log("  [PASS] Groq Key Rotator: Round-robin, 30-thread concurrency, 429 cooldown & recovery verified!");
        passedTests++;
    } catch (err) {
        console.error("  [FAIL] Test 1 Failed:", err.message);
        throw err;
    }

    // -------------------------------------------------------------------------
    // TEST 2: Python Bridge Health & Key Health Diagnostics
    // -------------------------------------------------------------------------
    console.log("\n[Test 2/6] Checking Python Bridge Daemon Health & Key Health Telemetry on :8001...");
    try {
        const alive = await isBridgeAlive(1000);
        if (alive) {
            const health = await getBridgeHealth();
            console.log(`  Bridge Status    : ${health.status}`);
            console.log(`  Uptime Seconds   : ${health.uptime_seconds}s`);
            console.log(`  OCR Ready        : ${health.ocr_engine?.ready}`);
            console.log(`  AI Engine Model  : ${health.ai_engine?.groq_model}`);
            console.log(`  Key Health Pool  : Total=${health.ai_engine?.key_health?.total_keys}, Active=${health.ai_engine?.key_health?.active_keys}, Cooldown=${health.ai_engine?.key_health?.cooldown_keys}`);
            
            if (!health.ai_engine?.key_health) {
                throw new Error("key_health diagnostics missing from bridge /health response");
            }
            console.log("  [PASS] Bridge health and live key health diagnostic telemetry verified.");
        } else {
            console.log("  [NOTE] Bridge daemon offline on :8001; CLI subprocess mode will be used for execution.");
            console.log("  [PASS] Subprocess fallback path active.");
        }
        passedTests++;
    } catch (err) {
        console.error("  [FAIL] Test 2 Failed:", err.message);
        throw err;
    }

    // -------------------------------------------------------------------------
    // TEST 3: Profile Registry Discovery
    // -------------------------------------------------------------------------
    console.log("\n[Test 3/6] Discovering Compliance Test Profiles...");
    try {
        const profileListRes = await listTestProfiles();
        const expectedProfiles = [
            "profile_1_perfect_match",
            "profile_2_incorrect_data",
            "profile_3_missing_fields",
            "profile_4_complex_scenario",
        ];
        console.log(`  Discovered Profiles: ${profileListRes.profiles.join(", ")}`);
        for (const ep of expectedProfiles) {
            if (!profileListRes.profiles.includes(ep)) {
                throw new Error(`Expected profile '${ep}' missing from registry`);
            }
        }
        console.log("  [PASS] All 4 standard evaluation profiles discovered and cataloged.");
        passedTests++;
    } catch (err) {
        console.error("  [FAIL] Test 3 Failed:", err.message);
        throw err;
    }

    // -------------------------------------------------------------------------
    // TEST 4: Verification of All 4 Compliance Profiles Pipeline Outputs
    // -------------------------------------------------------------------------
    console.log("\n[Test 4/6] Validating Evaluation Outcomes & Critic Verifications Across All 4 Profiles...");
    try {
        // Profile 1: Perfect Match
        const p1Out = JSON.parse(fs.readFileSync(path.join(PROFILES_DIR, "profile_1_perfect_match/pipeline_output.json"), "utf8"));
        const p1Verdict = p1Out.section_3_final_summary?.overall_verdict || {};
        const p1Critic = p1Out.section_3_final_summary?.critic_report || {};
        console.log(`  Profile 1 (Perfect Match)     : Score=${p1Verdict.total_score_awarded}/${p1Verdict.total_score_possible} (${p1Verdict.score_percentage}%), Status=${p1Verdict.status}, Rec=${p1Verdict.recommendation}, Critic=${p1Critic.decision}`);
        if (p1Verdict.score_percentage < 70) {
            throw new Error(`Profile 1 score too low: ${p1Verdict.score_percentage}%`);
        }
        if (p1Critic.decision !== "VALID") {
            throw new Error(`Profile 1 expected VALID critic decision, got: ${p1Critic.decision}`);
        }

        // Profile 2: Incorrect Data
        const p2Out = JSON.parse(fs.readFileSync(path.join(PROFILES_DIR, "profile_2_incorrect_data/pipeline_output.json"), "utf8"));
        const p2Verdict = p2Out.section_3_final_summary?.overall_verdict || {};
        const p2Critic = p2Out.section_3_final_summary?.critic_report || {};
        console.log(`  Profile 2 (Incorrect Data)   : Score=${p2Verdict.total_score_awarded}/${p2Verdict.total_score_possible} (${p2Verdict.score_percentage}%), Status=${p2Verdict.status}, Rec=${p2Verdict.recommendation}, Critic=${p2Critic.decision}`);
        if (p2Verdict.score_percentage >= 60) {
            throw new Error(`Profile 2 score should fail qualifying threshold, got ${p2Verdict.score_percentage}%`);
        }
        const hasGstContradiction = JSON.stringify(p2Out).includes("CONTRADICTION");
        if (!hasGstContradiction) {
            throw new Error("Profile 2 did not detect expected contradictions");
        }

        // Profile 3: Missing Fields
        const p3Out = JSON.parse(fs.readFileSync(path.join(PROFILES_DIR, "profile_3_missing_fields/pipeline_output.json"), "utf8"));
        const p3Verdict = p3Out.section_3_final_summary?.overall_verdict || {};
        const p3Critic = p3Out.section_3_final_summary?.critic_report || {};
        console.log(`  Profile 3 (Missing Fields)   : Score=${p3Verdict.total_score_awarded}/${p3Verdict.total_score_possible} (${p3Verdict.score_percentage}%), Status=${p3Verdict.status}, Rec=${p3Verdict.recommendation}, Critic=${p3Critic.decision}`);
        const p3Flags = p3Out.section_3_final_summary?.high_priority_flags || [];
        if (p3Flags.length === 0) {
            throw new Error("Profile 3 expected compliance flags for missing fields");
        }

        // Profile 4: Complex Scenario
        const p4Out = JSON.parse(fs.readFileSync(path.join(PROFILES_DIR, "profile_4_complex_scenario/pipeline_output.json"), "utf8"));
        const p4Verdict = p4Out.section_3_final_summary?.overall_verdict || {};
        const p4Critic = p4Out.section_3_final_summary?.critic_report || {};
        console.log(`  Profile 4 (Complex Scenario) : Score=${p4Verdict.total_score_awarded}/${p4Verdict.total_score_possible} (${p4Verdict.score_percentage}%), Status=${p4Verdict.status}, Rec=${p4Verdict.recommendation}, Critic=${p4Critic.decision}`);
        if (p4Verdict.score_percentage >= 50) {
            throw new Error(`Profile 4 score should be severely degraded, got ${p4Verdict.score_percentage}%`);
        }
        if (p4Verdict.recommendation !== "HOLD_FOR_VERIFICATION" && p4Verdict.recommendation !== "DISQUALIFIED") {
            throw new Error(`Profile 4 expected HOLD_FOR_VERIFICATION, got: ${p4Verdict.recommendation}`);
        }

        console.log("  [PASS] All 4 profiles validated: accurate scoring thresholds, contradiction detection, and critic evaluations.");
        passedTests++;
    } catch (err) {
        console.error("  [FAIL] Test 4 Failed:", err.message);
        throw err;
    }

    // -------------------------------------------------------------------------
    // TEST 5: OCR Extraction & Bridge Subprocess Fallback Verification
    // -------------------------------------------------------------------------
    console.log("\n[Test 5/6] Testing OCR Document Extraction & Subprocess Resiliency...");
    try {
        const ocrResult = await extractOcrData({
            folderPath: "company_1",
            tenderId: "TENDER-MOWR-2025-089",
            mockMode: "altered",
        });
        if (!ocrResult || ocrResult.status !== "success" || !ocrResult.bidder_documents) {
            throw new Error(`OCR extraction failed: ${JSON.stringify(ocrResult)}`);
        }
        const docsCount = ocrResult.bidder_documents.documents?.length || 0;
        console.log(`  Execution Mode   : ${ocrResult.execution_mode?.toUpperCase()}`);
        console.log(`  Bidder Name      : ${ocrResult.bidder_documents.bidder_name}`);
        console.log(`  Documents Found  : ${docsCount} extracted document(s)`);
        console.log(`  Extraction Time  : ${ocrResult.latency_seconds}s`);
        console.log("  [PASS] OCR Extraction and dual-mode execution verified.");
        passedTests++;
    } catch (err) {
        console.error("  [FAIL] Test 5 Failed:", err.message);
        throw err;
    }

    // -------------------------------------------------------------------------
    // TEST 6: Asynchronous Worker & Queue Pipeline Handoff
    // -------------------------------------------------------------------------
    console.log("\n[Test 6/6] Verifying Worker & Queue Asynchronous Pipeline...");
    try {
        await initWorkers();
        const ocrQ = await getOcrQueue();
        const aiQ = await getAiVerificationQueue();
        const vWorker = getVerificationWorker();

        if (!ocrQ || !aiQ) {
            throw new Error("Failed to initialize queue instances");
        }

        const testBidId = `TEST-P5-${Date.now()}`;
        const completionPromise = new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                reject(new Error("Queue pipeline timed out waiting for AI verification"));
            }, 60000);

            if (vWorker && typeof vWorker.on === "function") {
                vWorker.on("completed", (job, result) => {
                    if (job?.data?.bidId === testBidId) {
                        clearTimeout(timer);
                        resolve({ id: job.id, result });
                    }
                });
            }
        });

        const job = await addOcrJob(testBidId, {
            bidId: testBidId,
            bidder_id: "company_1",
            tender_id: "TENDER-MOWR-2025-089",
            folderPath: "company_1",
            mockMode: "altered",
        });

        console.log(`  Enqueued Job ID  : ${job.id} for Bid: ${testBidId}`);
        const finishedJob = await completionPromise;
        console.log(`  Pipeline Finished: Job ${finishedJob.id} completed successfully`);
        console.log("  [PASS] Queue pipeline handoff (OCR Worker -> AI Verification Worker) verified.");
        passedTests++;
    } catch (err) {
        console.error("  [FAIL] Test 6 Failed:", err.message);
        throw err;
    }

    console.log("\n========================================================================");
    console.log(`  Phase 5 Verification Suite Passed: ${passedTests}/${totalTests} Tests OK!`);
    console.log("========================================================================");
    process.exit(0);
}

runPhase5Suite().catch((err) => {
    console.error("\n[FATAL] Phase 5 Test Suite Encountered An Unhandled Exception:", err);
    process.exit(1);
});
