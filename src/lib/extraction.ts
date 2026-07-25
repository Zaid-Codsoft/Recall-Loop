import { PDFParse } from "pdf-parse";

/**
 * Extracts plain text from a PDF file buffer. Returns an empty string (with
 * `isEmpty: true`) for scanned/image-only PDFs that have no text layer, so
 * callers can surface a clear "failed" status instead of generating
 * questions from garbage input.
 */
export async function extractTextFromPdf(buffer: Buffer): Promise<{ text: string; isEmpty: boolean }> {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    const text = result.text.trim();
    return { text, isEmpty: text.length < 20 };
  } finally {
    await parser.destroy();
  }
}
