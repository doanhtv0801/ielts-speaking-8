"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// Minimal shape of the Web Speech API — not in default TS lib, and only
// Chrome/Edge implement it (as webkitSpeechRecognition). We feature-detect
// at runtime and degrade to manual transcript editing everywhere else.
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: unknown) => void) | null;
  onend: (() => void) | null;
}

type RecorderStatus = "idle" | "recording" | "stopped";

export function useAudioRecorder() {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [sttSupported, setSttSupported] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalTranscriptRef = useRef("");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    setSttSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  const cleanupStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setTranscript("");
    finalTranscriptRef.current = "";
    setAudioUrl(null);
    setAudioBlob(null);
    chunksRef.current = [];
    setElapsedSec(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
      };
      recorder.start();

      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const RecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (RecognitionCtor) {
        const recognition = new RecognitionCtor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";
        recognition.onresult = (e) => {
          let interim = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const result = e.results[i];
            if (result.isFinal) {
              finalTranscriptRef.current += result[0].transcript + " ";
            } else {
              interim += result[0].transcript;
            }
          }
          setTranscript((finalTranscriptRef.current + interim).trim());
        };
        recognition.onerror = () => {
          /* swallow — user can still edit the transcript manually */
        };
        recognition.onend = () => {
          // Some browsers stop recognition after silence; restart while still recording.
          if (mediaRecorderRef.current?.state === "recording") {
            try {
              recognition.start();
            } catch {
              /* already stopped */
            }
          }
        };
        recognitionRef.current = recognition;
        recognition.start();
      }

      setStatus("recording");
      timerRef.current = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    } catch {
      setError("Microphone access was denied or unavailable. Allow microphone access and try again.");
    }
  }, []);

  const stop = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    mediaRecorderRef.current?.stop();
    recognitionRef.current?.stop();
    cleanupStream();
    setStatus("stopped");
  }, [cleanupStream]);

  const reset = useCallback(() => {
    setStatus("idle");
    setElapsedSec(0);
    setTranscript("");
    finalTranscriptRef.current = "";
    setAudioUrl(null);
    setAudioBlob(null);
    setError(null);
  }, []);

  useEffect(() => cleanupStream, [cleanupStream]);

  return {
    status,
    elapsedSec,
    transcript,
    setTranscript,
    audioUrl,
    audioBlob,
    sttSupported,
    error,
    start,
    stop,
    reset,
  };
}
