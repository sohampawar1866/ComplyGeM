import { Worker } from "bullmq"
import { redisOptions } from "../../config/redis.js"
import { Bid, Tender } from "../../models/index.js"

const verificationWorker = new Worker(
    "aiVerificationQueue",
    async (job) => {
        const { bidId, tender_id } = job.data
        const bid = await Bid.findById(bidId)
        const tender = await Tender.findOne({ tender_id })

        if (!bid || !tender) return

        bid.status = "under_review"
        await bid.save()
    },
    { connection: redisOptions }
)

export { verificationWorker }
