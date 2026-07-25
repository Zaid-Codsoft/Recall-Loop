import Groq from "groq-sdk";

let cachedClient: Groq | null = null;

export function getGroqClient(): Groq {
  if (cachedClient) return cachedClient;

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GROQ_API_KEY. Copy .env.example to .env.local and fill it in.");
  }

  cachedClient = new Groq({ apiKey });
  return cachedClient;
}

export function getGroqModel(): string {
  return process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
}
