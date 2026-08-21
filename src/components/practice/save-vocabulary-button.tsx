"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BookmarkPlus, Check } from "lucide-react";

export function SaveVocabularyButton({
  phrase,
  meaning,
  ipa,
  example,
}: {
  phrase: string;
  meaning: string;
  ipa?: string;
  example?: string;
}) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    setLoading(true);
    try {
      const res = await fetch("/api/vocabulary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phrase, meaning, ipa, example }),
      });
      if (!res.ok) {
        toast.error("Could not save this expression.");
        return;
      }
      setSaved(true);
      toast.success(`Saved "${phrase}" to your vocabulary.`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button size="sm" variant={saved ? "secondary" : "outline"} disabled={loading || saved} onClick={handleSave}>
      {saved ? <Check className="size-3.5" /> : <BookmarkPlus className="size-3.5" />}
      {saved ? "Saved" : "Save to Vocabulary"}
    </Button>
  );
}
