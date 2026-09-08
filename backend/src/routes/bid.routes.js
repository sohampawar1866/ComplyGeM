import { Router } from "express"
import {
    submitBid,
    getMyBids,
    getBidsByTenderId,
    getBidById,
    getAllBids
} from "../controllers/bid.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router()

router.route("/submit").post(verifyJWT, submitBid)
router.route("/my-bids").get(verifyJWT, getMyBids)
router.route("/all").get(verifyJWT, getAllBids)
router.route("/").get(verifyJWT, getAllBids)
router.route("/tender/:tender_id").get(verifyJWT, getBidsByTenderId)
router.route("/:id").get(verifyJWT, getBidById)

export default router
