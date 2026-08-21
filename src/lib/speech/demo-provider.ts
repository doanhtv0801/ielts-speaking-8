import { SpeechToTextProvider, TranscribeInput, TranscribeResult } from "./types";

/**
 * DemoSTTProvider — used only when a server-side transcription call is made
 * (e.g. audio uploaded without a client-side transcript, or replaying the
 * pipeline for testing). It does not fabricate speech content; it returns an
 * honest placeholder so nobody mistakes it for a real transcript. The
 * primary MVP flow avoids this by transcribing in-browser instead.
 */
export class DemoSTTProvider implements SpeechToTextProvider {
  readonly name = "demo";

  async transcribe(input: TranscribeInput): Promise<TranscribeResult> {
    const approxSeconds = input.durationSec ?? Math.round(input.audioBuffer.byteLength / 16000);
    return {
      text: `[Demo STT placeholder — ${approxSeconds}s of audio received. Set STT_PROVIDER=whisper with OPENAI_API_KEY, or rely on the browser's live transcript, to get real text.]`,
      isDemo: true,
    };
  }
}
