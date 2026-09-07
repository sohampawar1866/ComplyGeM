import { Router } from "express"
import {
    getShortlistSuggestions,
    getAuditLogs
} from "../controllers/admin.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router()

router.route("/shortlist/:tender_id").get(verifyJWT, getShortlistSuggestions)
router.route("/audit-logs").get(verifyJWT, getAuditLogs)

export default router
