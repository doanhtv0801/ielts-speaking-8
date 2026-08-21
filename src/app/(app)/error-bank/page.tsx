import { ComingSoon } from "@/components/coming-soon";
import { AlertTriangle } from "lucide-react";

export default function ErrorBankPage() {
  return (
    <ComingSoon
      icon={AlertTriangle}
      title="Error Bank"
      description="Every grammar/vocabulary/fluency issue detected across your attempts, grouped and counted (e.g. Articles — 31, Prepositions — 24), with the real sentence you said and the correction. The evaluation pipeline already records these (see sentenceIssues on each evaluation) — the aggregated browsing view ships in Phase 2."
    />
  );
}
