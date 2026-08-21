"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AudioRecorder } from "@/components/practice/audio-recorder";

export function PracticeSession({ questionId }: { questionId: string }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit({ transcript, durationSec }: { transcript: string; audioBlob: Blob | null; durationSec: number }) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, transcript, durationSec }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(typeof data.error === "string" ? data.error : "Could not evaluate your answer. Please try again.");
        setSubmitting(false);
        return;
      }
      router.push(`/practice/result/${data.attemptId}`);
    } catch {
      toast.error("Network error — please try again.");
      setSubmitting(false);
    }
  }

  return <AudioRecorder onSubmit={handleSubmit} submitting={submitting} />;
}
