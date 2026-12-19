import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Sparkles } from 'lucide-react';
import { parseMealText } from '../services/api.ts';
import { useToast } from '../contexts/ToastContext.tsx';
import type { AiPlateAnalysis, MealType, UserGoalContext } from '../types/index.ts';
import { Button } from './ui/Primitives.tsx';

interface Props {
  mealType: MealType;
  goalContext?: UserGoalContext;
  exampleChips?: string[];
  onParsed: (analysis: AiPlateAnalysis) => void;
}

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

export function QuickTextLogBar({ mealType, goalContext, exampleChips, onParsed }: Props) {
  const { showToast } = useToast();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      try {
        recRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as Record<string, unknown>)['SpeechRecognition'] ||
        (window as unknown as Record<string, unknown>)['webkitSpeechRecognition'],
    );

  const toggleVoice = () => {
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as Record<string, new () => SpeechRecognitionLike>;
    const Ctor = w['SpeechRecognition'] || w['webkitSpeechRecognition'];
    if (!Ctor) return;
    try {
      const rec = new Ctor();
      rec.lang = 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length < 2) return;
    setBusy(true);
    try {
      const parsed = await parseMealText({
        text: trimmed,
        mealType,
        userGoalContext: goalContext,
      });
      setText('');
      onParsed(parsed);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not parse meal text.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="flex-1 min-w-0 relative flex items-center">
          <input
            type="text"
            maxLength={500}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder='Quick log: "2 boiled eggs, 1 scoop whey in water"'
            className="w-full h-10 rounded-control border border-border-subtle bg-bg px-3 pr-9 text-xs text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent-lime"
          />
          {speechSupported && (
            <button
              type="button"
              onClick={toggleVoice}
              aria-label={listening ? 'Stop voice input' : 'Dictate meal'}
              className={`absolute right-2 p-1 rounded-md transition-colors ${
                listening ? 'text-accent-coral' : 'text-ink-muted hover:text-ink-primary'
              }`}
            >
              {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
        <Button type="submit" size="sm" loading={busy} disabled={text.trim().length < 2} className="h-10 shrink-0">
          <Sparkles className="h-3.5 w-3.5" /> Log
        </Button>
      </form>
      {exampleChips && exampleChips.length > 0 && !text && (
        <div className="flex flex-wrap gap-1.5">
          {exampleChips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setText(chip)}
              className="rounded-control border border-border-subtle bg-bg-surface px-2.5 py-1 text-[11px] text-ink-secondary hover:text-ink-primary hover:border-accent-lime/40 transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
