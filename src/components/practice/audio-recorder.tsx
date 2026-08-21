"use client";
import { useState } from "react";
import { Mic, Square, Play, Pause, RotateCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { SpeakingTimer } from "@/components/practice/speaking-timer";
import { useAudioRecorder } from "@/hooks/use-audio-recorder";
import { cn } from "@/lib/utils";

export function AudioRecorder({
  onSubmit,
  submitting,
  minSeconds = 8,
}: {
  onSubmit: (data: { transcript: string; audioBlob: Blob | null; durationSec: number }) => void;
  submitting: boolean;
  minSeconds?: number;
}) {
  const rec = useAudioRecorder();
  const [playing, setPlaying] = useState(false);

  const canSubmit = rec.status === "stopped" && rec.transcript.trim().length > 0 && !submitting;
  const tooShort = rec.status === "stopped" && rec.elapsedSec < minSeconds;

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-5 py-4">
        {rec.error && <p className="text-sm text-status-critical">{rec.error}</p>}

        {!rec.sttSupported && rec.status !== "idle" && (
          <p className="text-center text-xs text-muted-foreground">
            Live transcription isn&apos;t supported in this browser — type or fix your answer below before submitting.
          </p>
        )}

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={rec.status === "recording" ? rec.stop : rec.start}
            disabled={submitting}
            className={cn(
              "flex size-20 items-center justify-center rounded-full shadow-lg transition-all",
              rec.status === "recording"
                ? "bg-status-critical text-white animate-pulse"
                : "bg-primary text-primary-foreground hover:opacity-90"
            )}
            aria-label={rec.status === "recording" ? "Stop recording" : "Start recording"}
          >
            {rec.status === "recording" ? <Square className="size-7" /> : <Mic className="size-8" />}
          </button>
          <SpeakingTimer seconds={rec.elapsedSec} />
          <p className="text-xs text-muted-foreground">
            {rec.status === "idle" && "Tap to start recording"}
            {rec.status === "recording" && "Recording — tap to stop"}
            {rec.status === "stopped" && "Recording stopped"}
          </p>
        </div>

        {rec.status === "stopped" && (
          <div className="flex w-full flex-col gap-3">
            {rec.audioUrl && (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    const audio = document.getElementById("replay-audio") as HTMLAudioElement | null;
                    if (!audio) return;
                    if (playing) {
                      audio.pause();
                    } else {
                      audio.play();
                    }
                  }}
                >
                  {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
                </Button>
                <audio
                  id="replay-audio"
                  src={rec.audioUrl}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onEnded={() => setPlaying(false)}
                  className="hidden"
                />
                <span className="text-sm text-muted-foreground">Replay your answer</span>
                <Button type="button" variant="ghost" size="sm" className="ml-auto" onClick={rec.reset}>
                  <RotateCcw className="size-3.5" /> Re-record
                </Button>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-medium text-muted-foreground">Your transcript (edit if needed)</p>
              <Textarea
                value={rec.transcript}
                onChange={(e) => rec.setTranscript(e.target.value)}
                rows={4}
                placeholder="Your speech-to-text transcript will appear here…"
              />
            </div>

            {tooShort && (
              <p className="text-xs text-status-serious">
                That was quite short — try to speak for at least {minSeconds} seconds for a meaningful evaluation.
              </p>
            )}

            <Button
              size="lg"
              disabled={!canSubmit}
              onClick={() => onSubmit({ transcript: rec.transcript.trim(), audioBlob: rec.audioBlob, durationSec: rec.elapsedSec })}
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {submitting ? "Analyzing your answer…" : "Submit Answer"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
