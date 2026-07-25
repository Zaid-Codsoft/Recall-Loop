import { DummyTranscriptionProvider } from "@/lib/transcription/dummy-provider";
import type { TranscriptionProvider } from "@/lib/transcription/types";

/**
 * Single swap point for Phase 2: replace this with a real provider
 * (e.g. `new WhisperProvider()`) once real speech-to-text is wired up.
 * Nothing else in the app needs to change.
 */
export function getTranscriptionProvider(): TranscriptionProvider {
  return new DummyTranscriptionProvider();
}

export type { TranscriptionInput, TranscriptionProvider, TranscriptionResult } from "@/lib/transcription/types";
