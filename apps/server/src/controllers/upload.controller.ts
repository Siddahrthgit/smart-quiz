import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { createUploadedDocument } from "../data/store";

export const uploadDocument = async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: "No PDF uploaded" });
  }

  const filePath = path.join(process.cwd(), "uploads", req.file.filename);
  const fileExists = fs.existsSync(filePath);

  if (!fileExists) {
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
