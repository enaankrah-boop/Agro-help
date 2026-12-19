import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Leaf,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CopyBundle } from '../data/translations';
import { ChatMessage, Language } from '../types';
import { useSpeechInput } from '../utils/voice';

interface ChatScreenProps {
  copy: CopyBundle;
  language: Language;
  step: number; // 1..5, 6 = completed
  messages: ChatMessage[];
  speakingId: string | null;
  onSpeak: (text: string, id: string) => void;
  onBack: () => void;
  onReply: (replyText: string) => void;
  onSkip: () => void;
  onSeeOptions: () => void;
  onRestart: () => void;
}

export function ChatScreen({
  copy,
  language,
  step,
  messages,
  speakingId,
  onSpeak,
  onBack,
  onReply,
  onSkip,
  onSeeOptions,
  onRestart,
}: ChatScreenProps) {
  const [inputValue, setInputValue] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const handleTranscript = useCallback((transcript: string) => {
    setInputValue(transcript);
  }, []);

  const { listening, unsupported, toggle: toggleMic, clearUnsupported } = useSpeechInput(
    handleTranscript,
    language
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, step]);

  const lastAssistantMsg = [...messages].reverse().find((m) => m.sender === 'assistant');
  const clampedStep = Math.min(Math.max(step, 1), 5);
  const progressPercent = step > 5 ? 100 : (clampedStep / 5) * 100;
  const activeOptions = step <= 5 ? copy.stepOptions[clampedStep - 1] ?? [] : [];
  const isSpeaking = speakingId === 'chat-latest';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onReply(trimmed);
    setInputValue('');
    clearUnsupported();
  };

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-2xl mx-auto flex flex-col justify-between bg-light-surface">
      {/* Top App Bar + Thin Progress Bar */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-4 pt-2.5 pb-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label={copy.back}
            className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-transform duration-100 ease-out active:scale-95 hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="font-title text-title-md text-light-on-surface truncate">
              {copy.advisorTitle}
            </span>
          </div>

          <button
            type="button"
            aria-label={isSpeaking ? copy.stopListening : copy.listen}
            onClick={() => {
              if (lastAssistantMsg) {
                onSpeak(lastAssistantMsg.text, 'chat-latest');
              }
            }}
            className={`inline-flex items-center justify-center w-12 h-12 rounded-full border transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
              isSpeaking
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-secondary-container text-light-on-secondary-container border-light-outline-variant'
            }`}
          >
            {isSpeaking ? (
              <VolumeX className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Volume2 className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Thin Progress Bar */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              {copy.stepOf(clampedStep, 5)}
            </span>
            {step > 5 && (
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-1 font-label text-label-md text-light-primary underline underline-offset-4"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.restartChat}</span>
              </button>
            )}
          </div>
          <div
            className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden"
            role="progressbar"
            aria-valuenow={clampedStep}
            aria-valuemin={1}
            aria-valuemax={5}
            aria-label={copy.stepOf(clampedStep, 5)}
          >
            <div
              className="h-full rounded-full bg-light-primary transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </header>

      {/* Chat Thread */}
      <main className="flex-1 px-4 py-5 flex flex-col gap-4">
        {messages.map((msg, idx) => {
          const isLatest = idx === messages.length - 1 && msg.sender === 'assistant';
          if (msg.sender === 'assistant') {
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-light-primary-container text-light-on-primary-container px-4 py-3.5">
                  <p
                    className={`font-body text-pretty ${
                      isLatest ? 'text-body-lg' : 'text-body-md'
                    }`}
                  >
                    {msg.text}
                  </p>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-4 py-3.5">
                <p className="font-body text-body-md text-pretty">{msg.text}</p>
              </div>
            </div>
          );
        })}

        {/* Three Large Quick-Reply Buttons + Skip Link */}
        {step <= 5 && activeOptions.length > 0 && (
          <section
            aria-label={copy.stepPrompts[clampedStep - 1]}
            className="flex flex-col gap-2.5 pt-1"
          >
            {activeOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onReply(option)}
                className="w-full min-h-14 px-4 py-3 rounded-xl bg-light-surface-container-lowest border-2 border-light-primary text-light-on-surface font-label text-label-lg flex items-center justify-between gap-3 text-left transition-transform duration-100 ease-out active:scale-95 hover:bg-light-primary-container hover:text-light-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>{option}</span>
                <ArrowRight className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
              </button>
            ))}

            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={onSkip}
                className="min-h-12 px-5 py-2 rounded-full font-label text-label-md text-light-on-surface-variant underline underline-offset-4 hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                {copy.skip}
              </button>
            </div>
          </section>
        )}

        {/* Complete Call-to-Action Card */}
        {step > 5 && (
          <section className="pt-2 flex flex-col gap-3">
            <button
              type="button"
              onClick={onSeeOptions}
              className="w-full min-h-14 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-2 transition-transform duration-100 ease-out active:scale-95 hover:bg-light-primary/95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span>{copy.viewOptions}</span>
              <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
            </button>
          </section>
        )}

        {unsupported && (
          <p className="font-body text-body-md text-warning text-center px-2">
            {copy.micUnsupported}
          </p>
        )}

        <div ref={endRef} />
      </main>

      {/* Bottom Input Bar with Text Input + Microphone Button */}
      <footer className="sticky bottom-0 z-20 bg-light-surface border-t border-light-outline-variant px-4 py-2.5">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <label htmlFor="chat-input" className="sr-only">
            {copy.micIdlePlaceholder}
          </label>
          <input
            id="chat-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={listening ? copy.micListeningPlaceholder : copy.micIdlePlaceholder}
            className="flex-1 min-h-12 px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          />

          {inputValue.trim().length > 0 && (
            <button
              type="submit"
              aria-label={copy.sendMessageAria}
              className="w-12 h-12 shrink-0 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
            >
              <Send className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleMic}
            aria-label={listening ? copy.micStopAria : copy.micStartAria}
            className={`w-14 h-14 shrink-0 rounded-full flex items-center justify-center transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
              listening
                ? 'bg-light-secondary text-light-on-secondary'
                : 'bg-light-primary text-light-on-primary'
            }`}
          >
            {listening ? (
              <MicOff className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Mic className="w-6 h-6" aria-hidden="true" />
            )}
          </button>
        </form>
      </footer>
    </div>
  );
}
