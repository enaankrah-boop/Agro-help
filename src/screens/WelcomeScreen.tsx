import { useState } from 'react';
import { ArrowRight, CheckCircle2, Leaf, Sprout } from 'lucide-react';
import { CopyBundle } from '../data/translations';
import { ConsentMode, Language } from '../types';

interface WelcomeScreenProps {
  copy: CopyBundle;
  language: Language;
  consent: ConsentMode;
  hasSavedData: boolean;
  onSelectLanguage: (lang: Language) => void;
  onSelectConsent: (mode: ConsentMode) => void;
  onStart: () => void;
  onOpenMyFarm: () => void;
}

const WELCOME_IMAGE = '/src/assets/images/farmer_welcome_illustration_1797691397205.jpg';

export function WelcomeScreen({
  copy,
  language,
  consent,
  hasSavedData,
  onSelectLanguage,
  onSelectConsent,
  onStart,
  onOpenMyFarm,
}: WelcomeScreenProps) {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <div className="min-h-screen w-full max-w-md lg:max-w-5xl mx-auto px-4 sm:px-6 py-5 lg:py-8 flex flex-col justify-between gap-6">
      {/* Minimal Brand Header */}
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <Leaf className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-title text-title-lg text-light-on-surface whitespace-nowrap shrink-0">
            {copy.brandName}
          </span>
        </div>

        <span className="font-label text-label-md text-light-on-surface-variant whitespace-nowrap shrink-0">
          {copy.regionLabel}
        </span>
      </header>

      {/* Main Welcome Content */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center my-auto">
        {/* Friendly Farmer Illustration */}
        <div className="lg:col-span-6 w-full overflow-hidden rounded-3xl border border-light-outline-variant bg-light-surface-container-low">
          {!imgError ? (
            <img
              src={WELCOME_IMAGE}
              alt={copy.welcomeImageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-52 sm:h-64 lg:h-[400px] object-cover object-center"
            />
          ) : (
            <div className="w-full h-52 sm:h-64 lg:h-[400px] bg-gradient-to-br from-light-primary-container via-light-surface-container-low to-light-secondary-container flex flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
                <Sprout className="w-8 h-8" aria-hidden="true" />
              </div>
              <p className="font-title text-title-md text-light-on-surface">
                {copy.regionLabel}
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Headline, Language, CTA, Consent */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Headline & One-Line Description */}
          <section className="flex flex-col gap-1.5">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {copy.welcomeHeadline}
            </h1>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant text-pretty">
              {copy.welcomeSubline}
            </p>
          </section>

          {/* Language Picker (English, Twi) */}
          <section aria-label={copy.languageLabel} className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              {copy.languageLabel}
            </span>
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={copy.languageLabel}>
              {(['en', 'tw'] as Language[]).map((lang) => {
                const active = language === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSelectLanguage(lang)}
                    className={`min-h-12 px-4 py-2.5 rounded-full font-label text-label-lg flex items-center justify-center gap-2 whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-2 border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    {active && <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />}
                    <span>{lang === 'en' ? 'English' : 'Twi'}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Big Start Button */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onStart}
              className="w-full inline-flex items-center justify-center gap-2 min-h-14 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 hover:bg-light-primary/95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span>{copy.start}</span>
              <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
            </button>

            {hasSavedData && (
              <button
                type="button"
                onClick={onOpenMyFarm}
                className="w-full min-h-12 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-md flex items-center justify-center gap-2 whitespace-nowrap hover:bg-light-surface-container-low transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>{copy.openMyFarm}</span>
              </button>
            )}
          </div>

          {/* Short Consent Card */}
          <article className="w-full rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-4">
            <header className="flex items-start gap-3">
              <div className="w-10 h-10 shrink-0 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                <Sprout className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-title text-title-md text-light-on-surface text-balance leading-snug pt-1">
                {copy.consentQuestion}
              </h2>
            </header>

            <footer className="grid grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={consent === 'remember'}
                onClick={() => onSelectConsent('remember')}
                className={`min-h-12 px-3 py-2.5 rounded-full font-label text-label-md lg:text-label-lg flex items-center justify-center text-center whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                  consent === 'remember'
                    ? 'bg-light-primary-container text-light-on-primary-container border border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span>{copy.consentRemember}</span>
              </button>

              <button
                type="button"
                aria-pressed={consent === 'session'}
                onClick={() => onSelectConsent('session')}
                className={`min-h-12 px-3 py-2.5 rounded-full font-label text-label-md lg:text-label-lg flex items-center justify-center text-center whitespace-nowrap transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                  consent === 'session'
                    ? 'bg-light-primary-container text-light-on-primary-container border border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span>{copy.consentSession}</span>
              </button>
            </footer>
          </article>
        </div>
      </main>

      {/* Footer with Small Privacy Link */}
      <footer className="flex items-center justify-center pt-1">
        <button
          type="button"
          onClick={() => setPrivacyOpen(true)}
          className="min-h-12 px-4 py-2 rounded-full font-label text-label-md text-light-primary underline underline-offset-4 hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
        >
          {copy.privacy}
        </button>
      </footer>

      {/* Simple Privacy Disclosure Sheet */}
      {privacyOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setPrivacyOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-title"
            className="w-full max-w-md rounded-3xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="privacy-title" className="font-title text-title-lg text-light-on-surface">
              {copy.privacyTitle}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {copy.privacyBody}
            </p>
            <button
              type="button"
              onClick={() => setPrivacyOpen(false)}
              className="w-full min-h-12 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-transform duration-100 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              {copy.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
