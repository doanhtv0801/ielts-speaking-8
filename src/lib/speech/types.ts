// SpeechToTextProvider abstraction (spec section 43). The default practice
// flow in this build transcribes client-side via the Web Speech API (see
// src/hooks/use-audio-recorder.ts) for zero-cost, zero-key operation, but
// every recorded answer also uploads its audio so a server-side provider can
// be swapped in later (Whisper, Google STT, Azure, Deepgram) without
// touching any UI code — only STT_PROVIDER in .env changes.

export interface TranscribeInput {
  audioBuffer: Buffer;
  mimeType: string;
  durationSec?: number;
}

export interface TranscribedWord {
  word: string;
  startSec: number;
  endSec: number;
}

export interface TranscribeResult {
  text: string;
  words?: TranscribedWord[];
  isDemo?: boolean;
}

export interface SpeechToTextProvider {
  readonly name: string;
  transcribe(input: TranscribeInput): Promise<TranscribeResult>;
}
