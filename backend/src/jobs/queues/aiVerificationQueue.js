import { Queue } from "bullmq"
import { redisOptions } from "../../config/redis.js"

const aiVerificationQueue = new Queue("aiVerificationQueue", { connection: redisOptions })

const addAiVerificationJob = async (bidId, data) => {
    return await aiVerificationQueue.add("verify-bid-compliance", { bidId, ...data }, {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 }
    })
}

export { aiVerificationQueue, addAiVerificationJob }
