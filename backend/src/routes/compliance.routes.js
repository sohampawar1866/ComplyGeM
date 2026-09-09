import { Router } from "express"
import {
    saveAgenticReport,
    getComplianceReport,
    renderFinalDecision
} from "../controllers/compliance.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"
import { verifyRole } from "../middlewares/role.middleware.js"

const router = Router()

const OFFICER_ROLES = ["PROCUREMENT_OFFICER", "ADMIN", "SUPERADMIN"]

router.route("/report").post(verifyJWT, saveAgenticReport)
router.route("/report/:bidder_id").get(verifyJWT, getComplianceReport)
router.route("/decision/:reportId").patch(verifyJWT, verifyRole(...OFFICER_ROLES), renderFinalDecision)

export default router
