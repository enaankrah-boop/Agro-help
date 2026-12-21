"use client";

import { appConfig } from "@/config/app.config";
import { BackButton, Icon, ListenButton } from "@/components/ui";
import { useTrackOnce } from "@/components/useTrackOnce";

/**
 * Referral screen — spec Section 1 ("Mandatory handoff") and Section 5.
 * Not in the Stitch export; built in the same style.
 */
export default function ExpertPage() {
  useTrackOnce("expert", "expert_opened");
  const isDev = process.env.NODE_ENV !== "production";
  const missing = appConfig.referrals.some((r) => !r.phone);
  const spoken =
    "Get help from a local expert. For big spending, chemicals, or sick animals, a trained person near you can check your plan. " +
    appConfig.referrals.map((r) => `${r.title}. ${r.detail}.`).join(" ");

  return (
    <div className="min-h-dvh px-page-margin py-gutter-md flex flex-col gap-gutter-md">
      <header className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <BackButton />
          <ListenButton text={spoken} label="Listen to expert contacts" withText />
        </div>
        <div className="flex items-center gap-gutter-sm">
          <div className="w-12 h-12 shrink-0 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
            <Icon name="support_agent" />
          </div>
          <h1 className="font-headline text-headline-lg-mobile text-balance">Get help from a local expert</h1>
        </div>
        <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
          For big spending, chemicals or sick animals, a trained person near you can check your plan before you spend money.
        </p>
      </header>

      {isDev && missing && (
        <div role="note" className="rounded-lg border-2 border-dashed border-light-error p-gutter-md font-body text-body-md text-light-error">
          Setup needed: add phone-verified contacts in <code className="font-mono text-mono-sm">src/config/app.config.ts</code> → referrals. This note only shows in development.
        </div>
      )}

      <main className="flex flex-col gap-gutter-md">
        {appConfig.referrals.map((r) => (
          <article key={r.id} className="card flex flex-col gap-gutter-md">
            <header className="flex items-start gap-gutter-sm">
              <div className="w-12 h-12 shrink-0 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
                <Icon name={r.icon} />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-md">{r.title}</h2>
                <p className="font-body text-body-md text-light-on-surface-variant">{r.detail}</p>
              </div>
            </header>
            {r.phone || r.whatsapp ? (
              <div className="grid grid-cols-2 gap-gutter-sm">
                {r.phone && (
                  <a href={`tel:${r.phone}`} className="btn-primary min-h-12">
                    <Icon name="call" className="text-xl" />
                    <span>Call</span>
                  </a>
                )}
                {r.whatsapp && (
                  <a href={`https://wa.me/${r.whatsapp.replace(/\D/g, "")}`} className="btn-outline min-h-12">
                    <Icon name="chat" className="text-xl" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            ) : (
              <p className="font-body text-body-md text-light-on-surface-variant">
                Visit or ask at your district agriculture office for their number.
              </p>
            )}
          </article>
        ))}
      </main>

      <footer className="pt-gutter-xs pb-gutter-md text-center">
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Always follow the label on any spray, fertiliser or animal medicine.
        </p>
      </footer>
    </div>
  );
}
