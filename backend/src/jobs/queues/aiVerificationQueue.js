import { createQueue } from "./queueAdapter.js"

let aiVerificationQueueInstance = null

const getAiVerificationQueue = async () => {
    if (!aiVerificationQueueInstance) {
        aiVerificationQueueInstance = await createQueue("aiVerificationQueue")
    }
    return aiVerificationQueueInstance
}

const addAiVerificationJob = async (bidId, data = {}) => {
    const queue = await getAiVerificationQueue()
    return await queue.add("verify-bid-compliance", { bidId, ...data }, {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 }
    })
}

export { getAiVerificationQueue, addAiVerificationJob }

