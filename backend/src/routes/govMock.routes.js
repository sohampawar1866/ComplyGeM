import { Router } from "express"
import {
    getGstnRecord,
    getUdyamRecord,
    getPanRecord,
    createOrUpdateGovRecord
} from "../controllers/govMock.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router()

router.route("/gstn/:gstin").get(getGstnRecord)
router.route("/udyam/:udyamNo").get(getUdyamRecord)
router.route("/pan/:pan").get(getPanRecord)
router.route("/record").post(verifyJWT, createOrUpdateGovRecord)

export default router
