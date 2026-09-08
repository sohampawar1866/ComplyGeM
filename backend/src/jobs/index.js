import { initOcrWorker } from "./workers/ocrWorker.js";
import { initVerificationWorker, getVerificationWorker } from "./workers/verificationWorker.js";
import { addOcrJob } from "./queues/ocrQueue.js";
import { addAiVerificationJob } from "./queues/aiVerificationQueue.js";
import { isRedisOnline } from "./queues/queueAdapter.js";

/**
 * Initialize all queue workers.
 */
export async function initWorkers() {
    console.log("[Jobs] Initializing ComplyGeM queue workers...");
    const redisUp = await isRedisOnline(500);
    console.log(`[Jobs] Queue Mode: ${redisUp ? "Redis BullMQ" : "In-Memory Async Queue"}`);

    await initOcrWorker();
    await initVerificationWorker();

    console.log("[Jobs] OCR and AI Verification workers are active and listening.");
}

export {
    addOcrJob,
    addAiVerificationJob,
    initOcrWorker,
    initVerificationWorker,
    getVerificationWorker,
};
