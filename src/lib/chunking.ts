/**
 * Splits raw extracted text into concept-sized chunks for question
 * generation. Prefers breaking on headings/blank lines (semantic
 * boundaries); falls back to a max-length sliding split for unstructured
 * text so no chunk overwhelms the question-generation prompt.
 */

export interface TextChunk {
  title: string;
  content: string;
  position: number;
}

const MIN_CHUNK_LENGTH = 200;
const MAX_CHUNK_LENGTH = 1800;
const HEADING_PATTERN = /^(#{1,6}\s+.+|[A-Z][A-Za-z0-9 ,'-]{3,80}:)$/;

function splitIntoParagraphs(text: string): string[] {
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function deriveTitle(content: string, index: number): string {
  const firstLine = content.split("\n")[0]?.trim();
  if (firstLine && firstLine.length <= 80) {
    return firstLine.replace(/^#+\s*/, "").replace(/:$/, "");
  }
  return `Concept ${index + 1}`;
}

export function chunkText(rawText: string): TextChunk[] {
  const cleaned = rawText.replace(/\r\n/g, "\n").trim();
  if (!cleaned) return [];

  const paragraphs = splitIntoParagraphs(cleaned);
  const chunks: string[] = [];
  let current = "";

  for (const paragraph of paragraphs) {
    const startsNewSection = HEADING_PATTERN.test(paragraph.split("\n")[0] ?? "");
    const wouldOverflow = current.length + paragraph.length > MAX_CHUNK_LENGTH;

    if (current && (startsNewSection || wouldOverflow) && current.length >= MIN_CHUNK_LENGTH) {
      chunks.push(current.trim());
      current = paragraph;
    } else {
      current = current ? `${current}\n\n${paragraph}` : paragraph;
    }
  }
  if (current.trim()) chunks.push(current.trim());

  // Merge any trailing chunk that's too small into the previous one.
  const merged: string[] = [];
  for (const chunk of chunks) {
    const prev = merged[merged.length - 1];
    if (prev && chunk.length < MIN_CHUNK_LENGTH) {
      merged[merged.length - 1] = `${prev}\n\n${chunk}`;
    } else {
      merged.push(chunk);
    }
  }

  return merged.map((content, position) => ({
    title: deriveTitle(content, position),
    content,
    position,
  }));
}
