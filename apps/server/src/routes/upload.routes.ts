import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { uploadDocument } from "../controllers/upload.controller";

const uploadsDir = path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(), "uploads"));
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadsDir);
  },
  filename: (_req, file, callback) => {
    const safeName = file.originalname.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "");
    const fileName = `${Date.now()}-${safeName}`;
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
router.post("/", upload.single("file"), uploadDocument);

export default router;
