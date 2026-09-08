import { createQueue } from "./queueAdapter.js"

let ocrQueueInstance = null

const getOcrQueue = async () => {
    if (!ocrQueueInstance) {
        ocrQueueInstance = await createQueue("ocrQueue")
    }
    return ocrQueueInstance
}

const addOcrJob = async (documentOrBidId, data = {}) => {
    const queue = await getOcrQueue()
    return await queue.add("extract-ocr", { id: documentOrBidId, ...data }, {
        attempts: 3,
        backoff: { type: "exponential", delay: 1000 }
    })
}

export { getOcrQueue, addOcrJob }

