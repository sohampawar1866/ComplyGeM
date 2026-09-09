import { Router } from "express";
import {
    uploadDocument,
    saveOcrExtraction,
    getDocumentById,
    uploadDocumentFiles,
} from "../controllers/document.controller.js";
import { verifyJWT, optionalVerifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router.route("/upload").post(verifyJWT, uploadDocument);
router.route("/upload-files").post(optionalVerifyJWT, upload.array("files", 20), uploadDocumentFiles);
router.route("/ocr-data").post(verifyJWT, saveOcrExtraction);
router.route("/:document_id").get(verifyJWT, getDocumentById);

export default router;
