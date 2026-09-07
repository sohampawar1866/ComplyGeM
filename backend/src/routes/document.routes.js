import { Router } from "express"
import {
    uploadDocument,
    saveOcrExtraction,
    getDocumentById
} from "../controllers/document.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router()

router.route("/upload").post(verifyJWT, uploadDocument)
router.route("/ocr-data").post(verifyJWT, saveOcrExtraction)
router.route("/:document_id").get(verifyJWT, getDocumentById)

export default router
