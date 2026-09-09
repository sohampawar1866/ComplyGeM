import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, "../../uploads");

if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        let subfolder = UPLOADS_DIR;
        if (req.body.bidId) {
            subfolder = path.join(UPLOADS_DIR, req.body.bidId);
        } else if (req.baseUrl?.includes("tender") || req.originalUrl?.includes("tender") || req.body.folder === "tenders") {
            subfolder = path.join(UPLOADS_DIR, "tenders");
        }
        if (!fs.existsSync(subfolder)) {
            fs.mkdirSync(subfolder, { recursive: true });
        }
        cb(null, subfolder);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
        cb(null, `${base}-${uniqueSuffix}${ext}`);
    },
});

const fileFilter = (req, file, cb) => {
    const allowed = [".pdf", ".png", ".jpg", ".jpeg", ".docx"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error(`Unsupported file extension ${ext}. Allowed: ${allowed.join(", ")}`), false);
    }
};

export const upload = multer({
    storage,
    limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max
    fileFilter,
});
