import { Router } from "express"
import {
    getAdminDashboardStats,
    getBidderDashboardStats
} from "../controllers/dashboard.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router()

router.route("/admin").get(verifyJWT, getAdminDashboardStats)
router.route("/bidder").get(verifyJWT, getBidderDashboardStats)

export default router
