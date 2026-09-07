import { Queue } from "bullmq"
import { redisOptions } from "../../config/redis.js"

const ocrQueue = new Queue("ocrQueue", { connection: redisOptions })

const addOcrJob = async (documentId, data) => {
    return await ocrQueue.add("extract-ocr", { documentId, ...data }, {
        attempts: 3,
        backoff: { type: "exponential", delay: 1000 }
    })
}

export { ocrQueue, addOcrJob }
