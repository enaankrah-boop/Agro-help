import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckSquare,
  Download,
  Info,
  MessageCircle,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CropIcon, cropBadgeTone } from '../components/CropIcon';
import { buildPersonalizedWhyFits } from '../data/crops';
import { CopyBundle } from '../data/translations';
import { ConfidenceLevel, CropOption, FarmProfile, Language } from '../types';

interface CropDetailScreenProps {
  copy: CopyBundle;
  language: Language;
  profile: FarmProfile;
  crop: CropOption;
  confidence: ConfidenceLevel;
  checkedSteps: boolean[];
  isSaved: boolean;
  speakingId: string | null;
  onSpeak: (text: string, id: string) => void;
  onBack: () => void;
  onToggleStep: (stepIndex: number) => void;
  onTryThis: () => void;
  onOpenCheckIn: () => void;
  onAskInChat: (question: string) => void;
  onDownloadData: () => void;
}

export function CropDetailScreen({
  copy,
  language,
  profile,
  crop,
  confidence,
  checkedSteps,
  isSaved,
  speakingId,
  onSpeak,
  onBack,
  onToggleStep,
  onTryThis,
  onOpenCheckIn,
  onAskInChat,
  onDownloadData,
}: CropDetailScreenProps) {
  const [expertOpen, setExpertOpen] = useState(false);

  const whyFitsText = buildPersonalizedWhyFits(crop, profile, language);
  const steps = crop.firstSteps[language];
  const isSpeaking = speakingId === `detail-${crop.id}`;

  const speechText = `${crop.name[language]}, ${copy.matchBadges[confidence]}. ${copy.whyItFitsYou}: ${whyFitsText} ${copy.watchOutFor}: ${crop.watchOutFor[language]} ${copy.firstSteps}: ${steps.join('. ')}`;

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-5">
      {/* Top Navigation Bar */}
      <header className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label={copy.back}
            className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-transform duration-100 ease-out active:scale-95 hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSpeak(speechText, `detail-${crop.id}`)}
            className={`inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-full border font-label text-label-md whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
              isSpeaking
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-secondary-container text-light-on-secondary-container border-light-outline-variant'
            }`}
          >
            {isSpeaking ? (
              <VolumeX className="w-5 h-5 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            )}
            <span>{isSpeaking ? copy.stopListening : copy.listen}</span>
          </button>
        </div>

        {/* Crop Header with Icon & Confidence Badge */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-14 h-14 shrink-0 rounded-full flex items-center justify-center ${cropBadgeTone(
                confidence
              )}`}
            >
              <CropIcon cropId={crop.id} className="w-7 h-7" />
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface truncate">
              {crop.name[language]}
            </h1>
          </div>

          <span
            className={`font-label text-label-md px-4 py-1.5 rounded-full whitespace-nowrap shrink-0 ${cropBadgeTone(
              confidence
            )}`}
          >
            {copy.matchBadges[confidence]}
          </span>
        </div>
      </header>

      {/* Main Content Cards */}
      <main className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Card 1: Why it fits you */}
        <section className="rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-2">
          <h2 className="font-title text-title-md text-light-on-surface">
            {copy.whyItFitsYou}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {whyFitsText}
          </p>
        </section>

        {/* Card 2: Watch out for (with Warning Icon) */}
        <section className="rounded-3xl bg-light-secondary-container border border-light-outline-variant p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-warning shrink-0" aria-hidden="true" />
            <h2 className="font-title text-title-md text-light-on-secondary-container">
              {copy.watchOutFor}
            </h2>
          </div>
          <p className="font-body text-body-md text-light-on-secondary-container text-pretty">
            {crop.watchOutFor[language]}
          </p>
        </section>

        {/* Card 3: Cost and time (Three Stat Tiles) */}
        <section className="rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3">
          <h2 className="font-title text-title-md text-light-on-surface">
            {copy.costAndTime}
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-light-surface-container-low p-3 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                {copy.costToStart}
              </span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">
                {crop.costAmount}
              </span>
            </div>
            <div className="rounded-2xl bg-light-surface-container-low p-3 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                {copy.firstIncome}
              </span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">
                {crop.firstIncome[language]}
              </span>
            </div>
            <div className="rounded-2xl bg-light-surface-container-low p-3 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                {copy.workLevel}
              </span>
              <span className="font-title text-title-md text-light-on-surface">
                {crop.workLevel[language]}
              </span>
            </div>
          </div>
        </section>

        {/* Card 5: I'm less sure because */}
        <section className="rounded-3xl bg-light-surface-container border border-light-outline-variant p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Info className="w-6 h-6 text-light-on-surface-variant shrink-0" aria-hidden="true" />
            <h2 className="font-title text-title-md text-light-on-surface">
              {copy.lessSureBecause}
            </h2>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {crop.lessSureBecause[language]}
          </p>
        </section>

        {/* Card 4: First steps (Numbered Checklist of 3 Steps) */}
        <section className="lg:col-span-2 rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3">
          <h2 className="font-title text-title-md text-light-on-surface">
            {copy.firstSteps}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
            {steps.map((stepText, idx) => {
              const checked = Boolean(checkedSteps[idx]);
              return (
                <button
                  key={stepText}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => onToggleStep(idx)}
                  className={`min-h-14 w-full px-4 py-3 rounded-2xl border flex items-center gap-3 text-left transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                    checked
                      ? 'bg-light-primary-container border-light-primary text-light-on-primary-container'
                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-6 h-6 text-light-primary shrink-0" aria-hidden="true" />
                  ) : (
                    <Square className="w-6 h-6 text-light-primary shrink-0" aria-hidden="true" />
                  )}
                  <span className="font-body text-body-md">{stepText}</span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Bottom Action Buttons */}
      <footer className="pt-1 pb-6 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={onTryThis}
          className="flex-1 min-h-14 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-2 whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 hover:bg-light-primary/95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
        >
          <span>{isSaved ? copy.savedToPlan : copy.tryThis}</span>
        </button>

        {isSaved && (
          <button
            type="button"
            onClick={onOpenCheckIn}
            className="flex-1 min-h-14 px-6 py-3.5 rounded-full bg-light-primary-container border border-light-primary text-light-on-primary-container font-label text-label-lg flex items-center justify-center gap-2 whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <span>{copy.openCheckIn}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setExpertOpen(true)}
          className="flex-1 min-h-14 px-6 py-3.5 rounded-full bg-light-surface-container-lowest border-2 border-light-primary text-light-primary font-label text-label-lg flex items-center justify-center gap-2 whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
        >
          <span>{copy.talkToExpert}</span>
        </button>
      </footer>

      {/* Extension Officer Sheet */}
      {expertOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setExpertOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="expert-title"
            className="w-full max-w-md rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="expert-title" className="font-title text-title-lg text-light-on-surface">
              {copy.expertModalTitle}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {copy.expertModalBody}
            </p>
            <p className="font-body text-body-md text-light-on-surface bg-light-secondary-container rounded-2xl p-3.5 text-pretty">
              {crop.extensionNote[language]}
            </p>
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                {copy.expertTipTitle}
              </span>
              <ul className="font-body text-body-md text-light-on-surface-variant list-disc pl-5 flex flex-col gap-1">
                <li>{copy.expertTip1}</li>
                <li>{copy.expertTip2}</li>
                <li>{copy.expertTip3}</li>
              </ul>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setExpertOpen(false);
                  onAskInChat(
                    language === 'tw'
                      ? `Mepɛ ${crop.name.tw} ho afotuo foforɔ`
                      : `Tell me more about growing ${crop.name.en.toLowerCase()} with ${profile.waterSource.toLowerCase()}`
                  );
                }}
                className="w-full min-h-12 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>{copy.askInChat}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onDownloadData();
                  setExpertOpen(false);
                }}
                className="w-full min-h-12 px-5 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-md flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{copy.downloadSummary}</span>
              </button>
              <button
                type="button"
                onClick={() => setExpertOpen(false)}
                className="w-full min-h-11 px-4 py-2 rounded-full font-label text-label-md text-light-on-surface-variant"
              >
                {copy.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
