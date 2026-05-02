import { Router } from "express";
import multer from "multer";
import { db } from "@workspace/db";
import { documentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const pdfParse: (buffer: Buffer) => Promise<{ text: string }> = require("pdf-parse");

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

router.get("/documents", async (req, res) => {
  try {
    const docs = await db
      .select({
        id: documentsTable.id,
        filename: documentsTable.filename,
        originalName: documentsTable.originalName,
        fileSize: documentsTable.fileSize,
        uploadedAt: documentsTable.uploadedAt,
      })
      .from(documentsTable)
      .orderBy(documentsTable.uploadedAt);
    res.json(docs);
  } catch (err) {
    req.log.error(err, "Failed to list documents");
    res.status(500).json({ error: "Failed to list documents" });
  }
});

router.post("/documents/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { originalname, buffer, size } = req.file;

    let extractedText = "";
    if (originalname.toLowerCase().endsWith(".pdf")) {
      const parsed = await pdfParse(buffer);
      extractedText = parsed.text || "";
    } else {
      extractedText = buffer.toString("utf-8");
    }

    const filename = `${Date.now()}-${originalname.replace(/\s+/g, "_")}`;

    const [doc] = await db
      .insert(documentsTable)
      .values({ filename, originalName: originalname, extractedText, fileSize: size })
      .returning();

    res.status(201).json({
      id: doc.id,
      filename: doc.filename,
      originalName: doc.originalName,
      fileSize: doc.fileSize,
      uploadedAt: doc.uploadedAt,
    });
  } catch (err) {
    req.log.error(err, "Failed to upload document");
    res.status(500).json({ error: "Failed to upload document" });
  }
});

router.delete("/documents/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await db.delete(documentsTable).where(eq(documentsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err, "Failed to delete document");
    res.status(500).json({ error: "Failed to delete document" });
  }
});

export default router;
