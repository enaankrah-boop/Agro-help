import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CropIcon } from '../components/CropIcon';
import { CopyBundle } from '../data/translations';
import { CheckInRecord, CropOption, Language } from '../types';
import { useSpeechInput } from '../utils/voice';

interface CheckInScreenProps {
  copy: CopyBundle;
  language: Language;
  crop: CropOption;
  record: CheckInRecord;
  speakingId: string | null;
  onSpeak: (text: string, id: string) => void;
  onBack: () => void;
  onSelectProgress: (progress: NonNullable<CheckInRecord['progress']>) => void;
  onSelectUseful: (useful: NonNullable<CheckInRecord['useful']>) => void;
  onAddNote: (noteText: string) => void;
}

export function CheckInScreen({
  copy,
  language,
  crop,
  record,
  speakingId,
  onSpeak,
  onBack,
  onSelectProgress,
  onSelectUseful,
  onAddNote,
}: CheckInScreenProps) {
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
  }, [record.notes.length]);

  const cropTitle = crop.name[language];
  const isSpeaking = speakingId === `checkin-${crop.id}`;
  const speechText = `${copy.howIsGoing(cropTitle)} ${copy.progressOptions.planted}, ${copy.progressOptions.not_started}, ${copy.progressOptions.changed}. ${copy.wasUseful}`;

  const progressChoices: Array<NonNullable<CheckInRecord['progress']>> = [
    'planted',
    'not_started',
    'changed',
  ];
  const usefulChoices: Array<NonNullable<CheckInRecord['useful']>> = [
    'yes',
    'somewhat',
    'no',
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onAddNote(trimmed);
    setInputValue('');
    clearUnsupported();
  };

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-2xl mx-auto flex flex-col justify-between bg-light-surface">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-4 py-2.5 flex items-center justify-between gap-2">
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
            <CropIcon cropId={crop.id} className="w-4 h-4" />
          </div>
          <span className="font-title text-title-md text-light-on-surface truncate">
            {cropTitle} {copy.checkInSuffix}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSpeak(speechText, `checkin-${crop.id}`)}
          aria-label={isSpeaking ? copy.stopListening : copy.listen}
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
      </header>

      {/* Check-in Thread */}
      <main className="flex-1 px-4 py-5 flex flex-col gap-4">
        {/* Question 1 */}
        <div className="flex justify-start">
          <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-light-primary-container text-light-on-primary-container px-4 py-3.5">
            <p className="font-body text-body-lg text-pretty">{copy.howIsGoing(cropTitle)}</p>
          </div>
        </div>

        {/* Large Emoji-Free Status Buttons */}
        <section aria-label={copy.howIsGoing(cropTitle)} className="flex flex-col gap-2.5">
          {progressChoices.map((choice) => {
            const active = record.progress === choice;
            return (
              <button
                key={choice}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectProgress(choice)}
                className={`w-full min-h-14 px-4 py-3 rounded-xl border-2 font-label text-label-lg flex items-center justify-between gap-3 text-left transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                  active
                    ? 'bg-light-primary-container border-light-primary text-light-on-primary-container'
                    : 'bg-light-surface-container-lowest border-light-primary text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                <span>{copy.progressOptions[choice]}</span>
                {active ? (
                  <CheckCircle2 className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                ) : (
                  <Circle className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </section>

        {/* Feedback reply to Progress */}
        {record.progress && (
          <div className="flex justify-start pt-1">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-light-secondary-container text-light-on-secondary-container px-4 py-3">
              <p className="font-body text-body-md text-pretty">
                {record.progress === 'planted'
                  ? copy.checkInReplyPlanted
                  : record.progress === 'not_started'
                  ? copy.checkInReplyNotStarted
                  : copy.checkInReplyChanged}
              </p>
            </div>
          </div>
        )}

        {/* Question 2: Was the advice useful? */}
        <div className="flex justify-start pt-2">
          <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-light-primary-container text-light-on-primary-container px-4 py-3.5">
            <p className="font-body text-body-lg text-pretty">{copy.wasUseful}</p>
          </div>
        </div>

        {/* Yes / Somewhat / No Buttons */}
        <section aria-label={copy.wasUseful} className="grid grid-cols-3 gap-2.5">
          {usefulChoices.map((choice) => {
            const active = record.useful === choice;
            return (
              <button
                key={choice}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectUseful(choice)}
                className={`min-h-14 px-2 py-2.5 rounded-xl border-2 font-label text-label-md sm:text-label-lg flex items-center justify-center text-center whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                  active
                    ? 'bg-light-primary-container border-light-primary text-light-on-primary-container'
                    : 'bg-light-surface-container-lowest border-light-primary text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                <span>{copy.usefulOptions[choice]}</span>
              </button>
            );
          })}
        </section>

        {record.useful && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-light-secondary-container text-light-on-secondary-container px-4 py-3">
              <p className="font-body text-body-md text-pretty">
                {record.useful === 'yes'
                  ? copy.checkInReplyUsefulYes
                  : copy.checkInReplyUsefulOther}
              </p>
            </div>
          </div>
        )}

        {/* Free-form check-in notes */}
        {record.notes.map((note) =>
          note.sender === 'farmer' ? (
            <div key={note.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface px-4 py-3">
                <p className="font-body text-body-md text-pretty">{note.text}</p>
              </div>
            </div>
          ) : (
            <div key={note.id} className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-light-primary-container text-light-on-primary-container px-4 py-3">
                <p className="font-body text-body-md text-pretty">{note.text}</p>
              </div>
            </div>
          )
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
          <label htmlFor="checkin-input" className="sr-only">
            {copy.micIdlePlaceholder}
          </label>
          <input
            id="checkin-input"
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
              className="w-12 h-12 shrink-0 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center transition-transform duration-100 ease-out active:scale-95"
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
