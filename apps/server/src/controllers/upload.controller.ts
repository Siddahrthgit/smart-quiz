import { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { PDFParse } from "pdf-parse";
import { createUploadedDocument, DocumentPage } from "../data/store";

const MAX_EXTRACTED_CHARACTERS = 120_000;
const uploadsDir = () => path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(), "uploads"));

export const uploadDocument = async (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ message: "No PDF uploaded" });
  const ownerUserId = (req as Request & { user?: { id?: string } }).user?.id;
  if (!ownerUserId) {
    fs.unlinkSync(path.join(uploadsDir(), req.file.filename));
    return res.status(401).json({ message: "Sign in to upload a PDF." });
  }
  const filePath = path.join(uploadsDir(), req.file.filename);
  if (!fs.existsSync(filePath)) return res.status(400).json({ message: "Uploaded file was not saved correctly" });
  const buffer = fs.readFileSync(filePath);
  if (buffer.length < 5 || buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    fs.unlinkSync(filePath);
    return res.status(400).json({ message: "The uploaded file is not a valid PDF." });
  }
  let parser: PDFParse | undefined;
  let extractedText = "";
  let pages: DocumentPage[] = [];
  try {
    parser = new PDFParse({ data: new Uint8Array(buffer) });
    const parsed = await parser.getText();
    extractedText = (parsed.text || "").trim();
    pages = (parsed.pages || []).map((page, index) => ({
      page: Number.isFinite(page.num) && page.num > 0 ? page.num : index + 1,
      text: (page.text || "").trim(),
    })).filter((page) => page.text.length > 0);
  } catch (error) {
    console.warn("PDF text extraction failed", error instanceof Error ? error.message : "unknown error");
    fs.unlinkSync(filePath);
    return res.status(422).json({ message: "IIA could not read this PDF. It may be damaged or scanned; scanned-PDF OCR is not supported yet." });
  } finally {
    if (parser) await parser.destroy().catch(() => undefined);
  }
  if (!extractedText) {
    fs.unlinkSync(filePath);
    return res.status(422).json({ message: "No selectable text was found. Scanned-PDF OCR is not supported yet." });
  }
  const truncated = extractedText.length > MAX_EXTRACTED_CHARACTERS;
  extractedText = extractedText.slice(0, MAX_EXTRACTED_CHARACTERS);
  let remaining = MAX_EXTRACTED_CHARACTERS;
  pages = pages.map((page) => {
    const text = page.text.slice(0, remaining);
    remaining -= text.length;
    return { page: page.page, text };
  }).filter((page) => page.text.length > 0);
  const document = createUploadedDocument({
    filename: req.file.filename, originalName: req.file.originalname.slice(0, 255),
    mimeType: "application/pdf", size: req.file.size, url: "", extractedText, pages, ownerUserId,
  });
  return res.status(201).json({
    id: document.id, filename: document.filename, originalName: document.originalName,
    mimeType: document.mimeType, size: document.size, url: "", uploadedAt: document.uploadedAt,
    textCharacters: extractedText.length, pagesIndexed: pages.length, textTruncated: truncated,
  });
};
