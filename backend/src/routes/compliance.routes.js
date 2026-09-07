import { Router } from "express"
import {
    saveAgenticReport,
    getComplianceReport,
    renderFinalDecision
} from "../controllers/compliance.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router()

router.route("/report").post(verifyJWT, saveAgenticReport)
router.route("/report/:bidder_id").get(verifyJWT, getComplianceReport)
router.route("/decision/:reportId").patch(verifyJWT, renderFinalDecision)

export default router
