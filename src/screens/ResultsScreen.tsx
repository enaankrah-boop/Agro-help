import { ArrowLeft, ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { CropIcon, cropBadgeTone } from '../components/CropIcon';
import { CopyBundle } from '../data/translations';
import { CropOption, FarmProfile, Language, RankedCrop } from '../types';

interface ResultsScreenProps {
  copy: CopyBundle;
  language: Language;
  profile: FarmProfile;
  options: RankedCrop[];
  viewMode: 'simple' | 'detailed';
  speakingId: string | null;
  onSpeak: (text: string, id: string) => void;
  onBack: () => void;
  onSetViewMode: (mode: 'simple' | 'detailed') => void;
  onExplore: (cropId: CropOption['id']) => void;
}

export function ResultsScreen({
  copy,
  language,
  profile,
  options,
  viewMode,
  speakingId,
  onSpeak,
  onBack,
  onSetViewMode,
  onExplore,
}: ResultsScreenProps) {
  const isSpeaking = speakingId === 'results-summary';
  const summaryLine = `${profile.landSize} · ${profile.waterSource} · ${profile.budget} · ${profile.goal}`;

  const speechText = `${copy.resultsTitle}. ${options
    .map(
      (o) =>
        `${o.name[language]}, ${copy.matchBadges[o.computedConfidence]}. ${o.tailoredReason}`
    )
    .join(' ')}`;

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-3xl lg:max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-5">
      {/* Top Navigation & Simple / Detailed Toggle */}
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

          {/* Simple / Detailed Toggle */}
          <div
            role="group"
            aria-label="View detail level"
            className="inline-flex items-center p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'simple'}
              onClick={() => onSetViewMode('simple')}
              className={`min-h-11 px-4 rounded-full font-label text-label-md whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                viewMode === 'simple'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-transparent text-light-on-surface-variant'
              }`}
            >
              {copy.simpleMode}
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'detailed'}
              onClick={() => onSetViewMode('detailed')}
              className={`min-h-11 px-4 rounded-full font-label text-label-md whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                viewMode === 'detailed'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-transparent text-light-on-surface-variant'
              }`}
            >
              {copy.detailedMode}
            </button>
          </div>

          <button
            type="button"
            aria-label={isSpeaking ? copy.stopListening : copy.listen}
            onClick={() => onSpeak(speechText, 'results-summary')}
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

        {/* Screen Title & Summary Strip */}
        <div className="flex flex-col gap-2">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
            {copy.resultsTitle}
          </h1>

          <div className="inline-flex w-fit flex-wrap items-center gap-1.5 px-4 py-2 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
            <span className="font-label text-label-md text-light-on-surface tabular-nums">
              {summaryLine}
            </span>
          </div>
        </div>
      </header>

      {/* Three Recommendation Cards */}
      <main className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        {options.map((option) => (
          <article
            key={option.id}
            className="w-full rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex flex-col gap-4">
              <header className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center ${cropBadgeTone(
                      option.computedConfidence
                    )}`}
                  >
                    <CropIcon cropId={option.id} className="w-6 h-6" />
                  </div>
                  <h2 className="font-title text-title-lg text-light-on-surface truncate">
                    {option.name[language]}
                  </h2>
                </div>

                <span
                  className={`font-label text-label-md px-3 py-1 rounded-full whitespace-nowrap shrink-0 ${cropBadgeTone(
                    option.computedConfidence
                  )}`}
                >
                  {copy.matchLabels[option.computedConfidence]}
                </span>
              </header>

              <div className="flex flex-col gap-3">
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {copy.whyFitsPrefix}
                  {option.tailoredReason}
                </p>

                {viewMode === 'detailed' && (
                  <p className="font-body text-body-md text-light-on-surface bg-light-surface-container-low rounded-xl px-3.5 py-2.5 text-pretty">
                    {option.detailedNote[language]}
                  </p>
                )}

                <dl className="grid grid-cols-3 gap-2 pt-3 border-t border-light-outline-variant">
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      {copy.costToStart}
                    </dt>
                    <dd className="font-body text-body-md text-light-on-surface tabular-nums">
                      {option.costLabel[language]} ({option.costAmount})
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      {copy.firstIncome}
                    </dt>
                    <dd className="font-body text-body-md text-light-on-surface tabular-nums">
                      {option.firstIncome[language]}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      {copy.workLevel}
                    </dt>
                    <dd className="font-body text-body-md text-light-on-surface">
                      {option.workLevel[language]}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <footer>
              <button
                type="button"
                onClick={() => onExplore(option.id)}
                className="w-full min-h-12 px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-2 whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 hover:bg-light-primary/95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>{copy.explore}</span>
                <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
              </button>
            </footer>
          </article>
        ))}
      </main>

      {/* Footer Note */}
      <footer className="pt-1 pb-6 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          {copy.resultsDisclaimer}
        </p>
      </footer>
    </div>
  );
}
