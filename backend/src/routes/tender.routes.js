import { Router } from "express"
import {
    parseTenderDocument,
    createTender,
    getAllTenders,
    getTenderById,
    closeTender
} from "../controllers/tender.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"
import { verifyRole } from "../middlewares/role.middleware.js"
import { upload } from "../middlewares/multer.middleware.js"

const router = Router()

const OFFICER_ROLES = ["PROCUREMENT_OFFICER", "ADMIN", "SUPERADMIN"]

router.route("/").get(getAllTenders)
router.route("/parse-document").post(verifyJWT, verifyRole(...OFFICER_ROLES), upload.single("document"), parseTenderDocument)
router.route("/create").post(verifyJWT, verifyRole(...OFFICER_ROLES), createTender)
router.route("/:tender_id").get(getTenderById)
router.route("/:tender_id/close").patch(verifyJWT, verifyRole(...OFFICER_ROLES), closeTender)

export default router
