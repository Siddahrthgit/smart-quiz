import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import multer from "multer";
import rateLimit from "express-rate-limit";
import { uploadDocument, generateQuizFromDocument } from "../controllers/upload.controller";
import { requireAuth } from "../middleware/auth.middleware";

const uploadsDir = path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(), "uploads"));
fs.mkdirSync(uploadsDir, { recursive: true });

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Upload request limit reached. Please wait before uploading again." },
});

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadsDir);
  },
  filename: (_req, file, callback) => {
    const fileName = `${randomUUID()}.pdf`;
    callback(null, fileName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype === "application/pdf" && file.originalname.toLowerCase().endsWith(".pdf")) {
      callback(null, true);
      return;
    }
    callback(new Error("Only PDF files are allowed"));
  },
});

const router = Router();
router.post("/", requireAuth, uploadLimiter, upload.single("file"), uploadDocument);
router.post("/:id/generate-quiz", requireAuth, uploadLimiter, generateQuizFromDocument);

export default router;
