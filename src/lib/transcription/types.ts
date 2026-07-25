export interface TranscriptionInput {
  /** Path of the audio file inside the Supabase Storage bucket. */
  storagePath: string;
  /** Original filename, useful for providers that key off extension/metadata. */
  fileName: string;
}

export interface TranscriptionResult {
  transcript: string;
  /** Set to true when the transcript is a stand-in, not real speech-to-text. */
  isMock: boolean;
}

/**
 * Abstraction over "turn an audio file into text". Swap `DummyTranscriptionProvider`
 * for a real implementation (Whisper, hosted STT API, etc.) in `index.ts`
 * without touching chunking, question generation, or scheduling.
 */
export interface TranscriptionProvider {
  transcribe(input: TranscriptionInput): Promise<TranscriptionResult>;
}
