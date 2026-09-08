import { Queue, Worker } from "bullmq";
import { redisOptions, redisConnection } from "../../config/redis.js";
import { EventEmitter } from "events";

let isRedisConnected = false;
let redisCheckDone = false;

const inMemoryQueues = new Map();

/**
 * In-memory fallback queue for offline / zero-dependency development
 */
class InMemoryQueue extends EventEmitter {
    constructor(name) {
        super();
        this.name = name;
        this.workers = [];
    }

    async add(jobName, data = {}, opts = {}) {
        const jobId = `job-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        const job = { id: jobId, name: jobName, data, opts };

        // Process asynchronously on next event loop tick
        setImmediate(async () => {
            for (const worker of this.workers) {
                try {
                    await worker.process(job);
                    this.emit("completed", job);
                } catch (err) {
                    console.error(`[InMemoryQueue:${this.name}] Job ${jobId} error:`, err.message);
                    this.emit("failed", job, err);
                }
            }
        });

        return job;
    }

    registerWorker(processor) {
        this.workers.push({ process: processor });
    }
}

/**
 * Check if Redis is online and responsive
 */
export async function isRedisOnline(timeoutMs = 800) {
    if (redisCheckDone && isRedisConnected) return true;
    try {
        const pong = await Promise.race([
            redisConnection.ping(),
            new Promise((_, reject) => setTimeout(() => reject(new Error("Redis ping timeout")), timeoutMs)),
        ]);
        isRedisConnected = pong === "PONG";
    } catch {
        isRedisConnected = false;
    }
    redisCheckDone = true;
    return isRedisConnected;
}

/**
 * Create or retrieve a queue (BullMQ or In-Memory fallback)
 */
export async function createQueue(queueName) {
    const online = await isRedisOnline();

    if (online) {
        try {
            return new Queue(queueName, { connection: redisOptions });
        } catch (err) {
            console.warn(`[QueueAdapter] Failed to initialize BullMQ for ${queueName}, using in-memory:`, err.message);
        }
    }

    if (!inMemoryQueues.has(queueName)) {
        inMemoryQueues.set(queueName, new InMemoryQueue(queueName));
    }
    return inMemoryQueues.get(queueName);
}

/**
 * Create or register a worker (BullMQ Worker or In-Memory processor)
 */
export async function createWorker(queueName, processor) {
    const online = await isRedisOnline();

    if (online) {
        try {
            return new Worker(queueName, processor, { connection: redisOptions });
        } catch (err) {
            console.warn(`[QueueAdapter] Failed to initialize BullMQ worker for ${queueName}, using in-memory:`, err.message);
        }
    }

    if (!inMemoryQueues.has(queueName)) {
        inMemoryQueues.set(queueName, new InMemoryQueue(queueName));
    }
    const memQueue = inMemoryQueues.get(queueName);
    memQueue.registerWorker(processor);
    return { name: queueName, mode: "in-memory" };
}
