import { ComingSoon } from "@/components/coming-soon";
import { MessageCircleQuestion } from "lucide-react";

export default function ExaminerPage() {
  return (
    <ComingSoon
      icon={MessageCircleQuestion}
      title="AI Examiner"
      description="A live, conversational mock examiner that asks natural follow-up questions based on what you just said — especially for deeper Part 3 probing. Planned for Phase 3."
      phase="Phase 3"
    />
  );
}
