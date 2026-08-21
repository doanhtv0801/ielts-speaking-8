import { ComingSoon } from "@/components/coming-soon";
import { Volume2 } from "lucide-react";

export default function PronunciationPage() {
  return (
    <ComingSoon
      icon={Volume2}
      title="Pronunciation Lab"
      description="Individual sounds, word stress, sentence stress, intonation, connected speech, shadowing, and minimal pairs — with real audio comparison once a pronunciation-analysis provider is wired in behind the existing TextToSpeechProvider/AIProvider abstractions. Planned for Phase 3."
      phase="Phase 3"
    />
  );
}
