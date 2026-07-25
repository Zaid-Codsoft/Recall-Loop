import type { TranscriptionInput, TranscriptionProvider, TranscriptionResult } from "@/lib/transcription/types";

/**
 * Stand-in for real speech-to-text (Whisper, hosted STT, etc.). Real audio
 * transcription is explicitly out of scope for this build (see
 * docs/REQUIREMENTS.md); this provider returns a canned sample lecture
 * transcript so the full ingestion -> question generation -> review pipeline
 * can be exercised end-to-end for any audio upload. The uploaded file itself
 * is still stored untouched in Supabase Storage so a real provider can
 * reprocess it later.
 */
const SAMPLE_TRANSCRIPT = `Introduction to Cellular Respiration

Cellular respiration is the process by which cells break down glucose in the presence of oxygen to release energy stored in chemical bonds. The overall reaction converts glucose and oxygen into carbon dioxide, water, and adenosine triphosphate, commonly known as ATP. ATP is the primary energy currency used by cells to power nearly all cellular activities, from muscle contraction to active transport across membranes.

Glycolysis

The first stage, glycolysis, takes place in the cytoplasm and does not require oxygen. During glycolysis, a single molecule of glucose, which contains six carbon atoms, is split into two molecules of pyruvate. This process produces a net gain of two ATP molecules and two molecules of NADH, an electron carrier that will be used later in the pathway.

The Krebs Cycle

Pyruvate produced by glycolysis is transported into the mitochondrial matrix, where it is converted into acetyl-CoA before entering the Krebs cycle, also called the citric acid cycle. Each turn of the Krebs cycle releases carbon dioxide as a waste product and generates additional NADH and FADH2, along with a small amount of ATP directly.

Electron Transport Chain

The NADH and FADH2 generated in earlier stages donate electrons to the electron transport chain, a series of protein complexes embedded in the inner mitochondrial membrane. As electrons move through the chain, energy is released and used to pump hydrogen ions across the membrane, creating a gradient. This gradient drives ATP synthase, an enzyme that produces the majority of the cell's ATP through a process called chemiosmosis. Oxygen serves as the final electron acceptor, combining with electrons and hydrogen ions to form water.

Why This Matters

Without oxygen, cells cannot complete the electron transport chain efficiently, which is why anaerobic conditions force cells to rely on far less efficient fermentation pathways. Understanding this energy pathway is fundamental to explaining why aerobic organisms can sustain much higher and more sustained levels of activity than organisms relying solely on anaerobic processes.`;

export class DummyTranscriptionProvider implements TranscriptionProvider {
  async transcribe(input: TranscriptionInput): Promise<TranscriptionResult> {
    console.info(`[DummyTranscriptionProvider] Using a mock transcript in place of real STT for "${input.fileName}".`);
    return {
      transcript: SAMPLE_TRANSCRIPT,
      isMock: true,
    };
  }
}
