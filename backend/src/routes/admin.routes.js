import { Router } from "express"
import {
    getShortlistSuggestions,
    getAuditLogs
} from "../controllers/admin.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"
import { verifyRole } from "../middlewares/role.middleware.js"

const router = Router()

const OFFICER_ROLES = ["PROCUREMENT_OFFICER", "ADMIN", "SUPERADMIN"]

router.route("/shortlist/:tender_id").get(verifyJWT, verifyRole(...OFFICER_ROLES), getShortlistSuggestions)
router.route("/audit-logs").get(verifyJWT, verifyRole(...OFFICER_ROLES), getAuditLogs)

export default router
