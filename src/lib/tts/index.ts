import { TextToSpeechProvider } from "./types";

/**
 * BrowserOnlyProvider is a deliberate stub: when TTS_PROVIDER=browser (the
 * default), synthesis happens entirely on the client via
 * `useSpeechSynthesis()`, so no server call is ever made. This factory
 * exists so a real provider can be dropped in later behind the same
 * TextToSpeechProvider interface.
 */
class BrowserOnlyProvider implements TextToSpeechProvider {
  readonly name = "browser";
  async synthesize(): Promise<never> {
    throw new Error(
      "TTS_PROVIDER=browser has no server-side implementation by design — synthesize client-side with useSpeechSynthesis()."
    );
  }
}

let cached: TextToSpeechProvider | null = null;

export function getTextToSpeechProvider(): TextToSpeechProvider {
  if (cached) return cached;
  const providerName = (process.env.TTS_PROVIDER || "browser").toLowerCase();
  switch (providerName) {
    case "browser":
    default:
      cached = new BrowserOnlyProvider();
      break;
  }
  return cached;
}

export * from "./types";
