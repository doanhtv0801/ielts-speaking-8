import { AIProvider } from "./types";
import { DemoAIProvider } from "./demo-provider";

let cached: AIProvider | null = null;

/**
 * Factory — the ONLY place in the app that decides which AIProvider
 * implementation is active. Every call site depends on the `AIProvider`
 * interface, never on a concrete class, so adding OpenAI/Gemini later means
 * adding one branch here (spec section 42).
 */
export function getAIProvider(): AIProvider {
  if (cached) return cached;

  const providerName = (process.env.AI_PROVIDER || "demo").toLowerCase();

  switch (providerName) {
    case "claude": {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        console.warn(
          "[ai] AI_PROVIDER=claude but ANTHROPIC_API_KEY is not set — falling back to DemoAIProvider."
        );
        cached = new DemoAIProvider();
        break;
      }
      // Lazy import so the SDK is never touched when running in demo mode.
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { ClaudeAIProvider } = require("./claude-provider");
      cached = new ClaudeAIProvider(apiKey);
      break;
    }
    case "demo":
    default:
      cached = new DemoAIProvider();
      break;
  }

  return cached!;
}

export * from "./types";
