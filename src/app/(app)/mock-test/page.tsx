import { ComingSoon } from "@/components/coming-soon";
import { Layers } from "lucide-react";

export default function MockTestPage() {
  return (
    <ComingSoon
      icon={Layers}
      title="Full Mock Test"
      description="A timed, full-length simulation of Part 1 → Part 2 → Part 3 with no feedback until the end, then a complete band breakdown, top mistakes, and strengths. Ships in Phase 2 once the core Speak → Analyze → Improve loop is solid."
    />
  );
}
