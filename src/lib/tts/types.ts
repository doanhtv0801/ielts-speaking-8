// TextToSpeechProvider abstraction (spec section 44). The default in this
// build is "browser": question audio, sample answers, and shadowing clips
// are all spoken client-side via the Web SpeechSynthesis API through
// src/hooks/use-speech-synthesis.ts — zero cost, zero key, works offline.
// A real server-side provider (ElevenLabs, Azure, Google TTS) can implement
// this interface later for higher-quality/native-accent audio without
// touching any component.

export interface SynthesizeInput {
  text: string;
  voice?: string;
}

export interface SynthesizeResult {
  audioBuffer: Buffer;
  mimeType: string;
}

export interface TextToSpeechProvider {
  readonly name: string;
  synthesize(input: SynthesizeInput): Promise<SynthesizeResult>;
}
