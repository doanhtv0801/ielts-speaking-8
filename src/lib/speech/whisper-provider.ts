import OpenAI from "openai";
import { SpeechToTextProvider, TranscribeInput, TranscribeResult } from "./types";

/** Real SpeechToTextProvider backed by OpenAI Whisper. Requires OPENAI_API_KEY. */
export class WhisperSTTProvider implements SpeechToTextProvider {
  readonly name = "whisper";
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async transcribe(input: TranscribeInput): Promise<TranscribeResult> {
    const file = new File([new Uint8Array(input.audioBuffer)], "answer.webm", { type: input.mimeType });
    const response = await this.client.audio.transcriptions.create({
      file,
      model: "whisper-1",
      response_format: "verbose_json",
    });
    const words =
      "words" in response && Array.isArray((response as any).words)
        ? (response as any).words.map((w: any) => ({
            word: w.word,
            startSec: w.start,
            endSec: w.end,
          }))
        : undefined;
    return { text: response.text, words };
  }
}
