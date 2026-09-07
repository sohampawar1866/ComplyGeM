import { Worker } from "bullmq"
import { redisOptions } from "../../config/redis.js"
import { Document } from "../../models/index.js"

const ocrWorker = new Worker(
    "ocrQueue",
    async (job) => {
        const { documentId } = job.data
        const document = await Document.findOne({ document_id: documentId })
        if (!document) return
        document.verificationStatus = "pending"
        await document.save()
    },
    { connection: redisOptions }
)

export { ocrWorker }
