import { ComingSoon } from "@/components/coming-soon";
import { Sparkles } from "lucide-react";

export default function CollocationsPage() {
  return (
    <ComingSoon
      icon={Sparkles}
      title="Collocations"
      description="Browse natural topic-based collocations with meaning, pronunciation, and a one-tap practice question for each. The data model already supports this (see collocations / user_collocations tables) — the dedicated browsing UI ships in Phase 2."
    />
  );
}
