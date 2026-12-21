"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { appConfig } from "@/config/app.config";
import { useApp, type Consent } from "@/lib/store";
import { BrandMark, Icon, Sheet } from "@/components/ui";

export default function WelcomePage() {
  const router = useRouter();
  const { state, update } = useApp();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [consent, setConsent] = useState<Consent>(state.consent);

  function start() {
    // No choice made → the privacy-preserving default: keep nothing after this chat.
    update({ consent: consent ?? "session" });
    router.push("/chat");
  }

  const twiPicked = state.lang === "tw";

  return (
    <div className="min-h-dvh px-page-margin py-gutter-md flex flex-col justify-between gap-gutter-lg">
      <header className="flex items-center justify-between gap-gutter-sm">
        <BrandMark />
        <span className="font-label text-label-md text-light-on-surface-variant px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low">
          {appConfig.tagline}
        </span>
      </header>

      <main className="flex flex-col gap-gutter-md">
        <div className="w-full overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-low">
          <Image
            src="/images/farmer-field.webp"
            alt="Friendly Ghanaian farmer standing in a green maize and cassava field"
            width={800}
            height={597}
            priority
            className="w-full h-48 object-cover"
          />
        </div>

        <section className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface text-balance">Find out what to grow on your land</h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Answer a few simple questions about your farm. Get ideas you can trust, with reasons.
          </p>
        </section>

        <section aria-label="Choose language" className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">Language</span>
          <div className="grid grid-cols-2 gap-gutter-sm" role="radiogroup" aria-label="Language">
            {appConfig.languages.map((l) => {
              const active = state.lang === l.code;
              return (
                <button
                  key={l.code}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => update({ lang: l.code as "en" | "tw" })}
                  className={`tap min-h-12 px-gutter-md py-gutter-sm rounded-full font-label text-label-lg flex items-center justify-center gap-gutter-xs ${
                    active
                      ? "bg-light-primary text-light-on-primary border-2 border-light-primary"
                      : "bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant"
                  }`}
                >
                  {active && <Icon name="check_circle" className="text-xl" />}
                  <span>{l.label}</span>
                </button>
              );
            })}
          </div>
          {twiPicked && (
            <p className="font-body text-body-md text-light-on-surface-variant" role="status">
              Twi is coming soon. For now the advisor speaks English.
            </p>
          )}
        </section>

        <button type="button" onClick={start} className="btn-primary">
          <span>Start</span>
          <Icon name="arrow_forward" />
        </button>

        <article className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-start gap-gutter-sm">
            <div className="w-10 h-10 shrink-0 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <Icon name="spa" className="text-xl" />
            </div>
            <h2 className="font-title text-title-md text-light-on-surface text-balance">Remember my farm so I don&apos;t ask again?</h2>
          </header>
          <div className="grid grid-cols-2 gap-gutter-sm" role="radiogroup" aria-label="Remember my farm">
            {(
              [
                ["remember", "Yes, remember"],
                ["session", "Just this chat"],
              ] as const
            ).map(([value, label]) => {
              const active = consent === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setConsent(value)}
                  className={`tap min-h-12 px-gutter-sm py-gutter-sm rounded-full border font-label text-label-lg flex items-center justify-center text-center ${
                    active
                      ? "bg-light-primary-container text-light-on-primary-container border-light-primary"
                      : "bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </article>
      </main>

      <footer className="flex items-center justify-center gap-gutter-sm pb-gutter-xs">
        <button
          type="button"
          onClick={() => setPrivacyOpen(true)}
          className="tap min-h-12 px-gutter-md py-gutter-sm rounded-full font-label text-label-md text-light-primary underline underline-offset-4"
        >
          Privacy
        </button>
        {state.profile && (
          <Link href="/my-farm" className="tap min-h-12 px-gutter-md py-gutter-sm rounded-full font-label text-label-md text-light-primary underline underline-offset-4 inline-flex items-center">
            My farm
          </Link>
        )}
      </footer>

      <Sheet open={privacyOpen} title="Your farm stays private" onClose={() => setPrivacyOpen(false)}>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{appConfig.privacy.summary}</p>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          This advisor gives general advice. For big spending, chemicals or sick animals, please check with your extension officer or vet.
        </p>
        <button type="button" onClick={() => setPrivacyOpen(false)} className="btn-primary min-h-12">
          Close
        </button>
      </Sheet>
    </div>
  );
}
