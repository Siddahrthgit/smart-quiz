import { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { createUploadedDocument } from "../data/store";

const uploadsDir = () => path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(), "uploads"));

export const uploadDocument = async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: "No PDF uploaded" });
  }

  const filePath = path.join(uploadsDir(), req.file.filename);
  if (!fs.existsSync(filePath)) {
    return res.status(400).json({ message: "Uploaded file was not saved correctly" });
  }

  const document = createUploadedDocument({
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    url: `/uploads/${req.file.filename}`,
  });

  return res.status(201).json(document);
};
