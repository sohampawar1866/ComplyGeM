import { Router } from "express"
import {
    createTender,
    getAllTenders,
    getTenderById,
    closeTender
} from "../controllers/tender.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router()

router.route("/").get(getAllTenders)
router.route("/create").post(verifyJWT, createTender)
router.route("/:tender_id").get(getTenderById)
router.route("/:tender_id/close").patch(verifyJWT, closeTender)

export default router
