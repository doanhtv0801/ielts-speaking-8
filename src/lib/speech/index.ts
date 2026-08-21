import { SpeechToTextProvider } from "./types";
import { DemoSTTProvider } from "./demo-provider";

let cached: SpeechToTextProvider | null = null;

export function getSpeechToTextProvider(): SpeechToTextProvider {
  if (cached) return cached;

  const providerName = (process.env.STT_PROVIDER || "demo").toLowerCase();

  switch (providerName) {
    case "whisper": {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        console.warn("[speech] STT_PROVIDER=whisper but OPENAI_API_KEY is not set — falling back to DemoSTTProvider.");
        cached = new DemoSTTProvider();
        break;
      }
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { WhisperSTTProvider } = require("./whisper-provider");
      cached = new WhisperSTTProvider(apiKey);
      break;
    }
    case "browser":
      // Server never transcribes in this mode — the client already sent a
      // transcript captured via the Web Speech API. This factory is only
      // reached if a server route is called anyway (e.g. re-transcription),
      // so fall back to the honest demo provider rather than throwing.
      cached = new DemoSTTProvider();
      break;
    case "demo":
    default:
      cached = new DemoSTTProvider();
      break;
  }

  return cached!;
}

export * from "./types";
