"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { appConfig } from "@/config/app.config";
import { BackButton, ConfidenceBadge, CropBadge, Icon, ListenButton, SampleDataBanner } from "@/components/ui";
import { useProfileOrRedirect } from "@/components/useProfileOrRedirect";
import { useTrackOnce } from "@/components/useTrackOnce";
import { getEnterprise } from "@/lib/catalogue";
import { recommend } from "@/lib/engine";

const workLabel = { low: "Low", medium: "Medium", high: "High", daily: "Daily" } as const;

export default function OptionPage() {
  const { id } = useParams<{ id: string }>();
  const { state, update, track } = useProfileOrRedirect();
  const enterprise = getEnterprise(id);
  const profile = state.profile;

  // Recompute for this one option so the reasons match the farmer's current details.
  const rec = useMemo(() => {
    if (!profile || !enterprise) return null;
    return recommend(profile).recommendations.find((r) => r.enterprise.id === id) ?? recommend(profile, [enterprise]).recommendations[0] ?? null;
  }, [profile, enterprise, id]);
  useTrackOnce(enterprise ? id : null, "option_viewed", enterprise?.id, () => ({ confidence: rec?.confidence ?? null }));

  if (!profile) return null;
  if (!enterprise)
    return (
      <div className="min-h-dvh px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        <BackButton href="/results" label="Back to Results" />
        <p className="font-body text-body-lg">I don&apos;t have that option. Please go back to your results.</p>
      </div>
    );

  const e = enterprise;
  const steps = state.steps[e.id] ?? e.firstSteps.map(() => false);
  const saved = state.plans.some((p) => p.id === e.id);

  function toggleStep(i: number) {
    update((s) => {
      const cur = s.steps[e.id] ?? e.firstSteps.map(() => false);
      const next = cur.map((v, j) => (j === i ? !v : v));
      return { steps: { ...s.steps, [e.id]: next } };
    });
  }

  function savePlan() {
    if (saved) return;
    track("plan_saved", e.id, { confidence: rec?.confidence ?? null });
    update((s) => ({
      plans: [{ id: e.id, savedAt: new Date().toISOString(), confidence: rec?.confidence ?? "Low" }, ...s.plans.filter((p) => p.id !== e.id)],
    }));
  }

  const [a, b] = e.monthsToIncome;
  const spoken = [
    e.name,
    rec ? `Why it fits you. ${rec.whyItFits}` : "",
    `Watch out for. ${e.watchOut}`,
    `First steps. ${e.firstSteps.map((s, i) => `${i + 1}. ${s}.`).join(" ")}`,
  ].join(" ");

  return (
    <div className="min-h-dvh px-page-margin py-gutter-md flex flex-col gap-gutter-md">
      <header className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <BackButton label="Back to Results" />
          <ListenButton text={spoken} label={`Listen to ${e.name} advice`} withText />
        </div>
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <CropBadge icon={e.icon} type={e.type} size="lg" />
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">{e.name}</h1>
          </div>
          {rec && <ConfidenceBadge level={rec.confidence} suffix=" match" />}
        </div>
        <SampleDataBanner />
      </header>

      <main className="flex flex-col gap-gutter-md">
        {rec ? (
          <section className="card flex flex-col gap-gutter-xs">
            <h2 className="font-title text-title-md">Why it fits you</h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {rec.whyItFits} {e.detailNote}
            </p>
          </section>
        ) : (
          <section className="rounded-xl bg-light-surface-container border border-light-outline-variant p-gutter-md">
            <p className="font-body text-body-md text-light-on-surface-variant">
              This option may not fit your current farm details. Check with your extension officer before you start.
            </p>
          </section>
        )}

        <section className="rounded-xl bg-light-secondary-container border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-sm">
            <Icon name="warning" className="text-2xl text-warning" />
            <h2 className="font-title text-title-md text-light-on-secondary-container">Watch out for</h2>
          </div>
          <p className="font-body text-body-md text-light-on-secondary-container text-pretty">{e.watchOut}</p>
        </section>

        <section className="card flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md">Cost and time</h2>
          <div className="grid grid-cols-3 gap-gutter-sm">
            {[
              ["Cost to start", appConfig.budgetBands[e.costBand]?.label ?? ""],
              ["First income", a === b ? `${a} mo` : `${a}–${b} mo`],
              ["Work level", workLabel[e.labour]],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-light-surface-container-low p-gutter-sm flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">{label}</span>
                <span className="font-title text-title-md tabular-nums">{value}</span>
              </div>
            ))}
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">Costs cover: {e.costNote.toLowerCase()}.</p>
        </section>

        <section className="card flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md">First steps</h2>
          <div className="flex flex-col gap-gutter-sm">
            {e.firstSteps.map((s, i) => (
              <button
                key={s}
                type="button"
                role="checkbox"
                aria-checked={steps[i]}
                onClick={() => toggleStep(i)}
                className={`tap min-h-14 w-full px-gutter-md py-gutter-sm rounded-lg border border-light-outline-variant flex items-center gap-gutter-sm text-left ${
                  steps[i] ? "bg-light-primary-container" : "bg-light-surface-container-low"
                }`}
              >
                <Icon name={steps[i] ? "check_box" : "check_box_outline_blank"} className="text-2xl text-light-primary shrink-0" />
                <span className="font-body text-body-md">
                  {i + 1}. {s}
                </span>
              </button>
            ))}
          </div>
        </section>

        {rec?.expertNudge && (
          <section className="rounded-xl border-2 border-light-primary bg-light-surface-container-lowest p-gutter-md flex items-start gap-gutter-sm">
            <Icon name="support_agent" className="text-2xl text-light-primary shrink-0" />
            <p className="font-body text-body-md">{rec.expertNudge}</p>
          </section>
        )}

        {rec && (
          <section className="rounded-xl bg-light-surface-container border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <Icon name="info" className="text-2xl text-light-on-surface-variant" />
              <h2 className="font-title text-title-md">I&apos;m less sure because</h2>
            </div>
            <ul className="font-body text-body-md text-light-on-surface-variant flex flex-col gap-gutter-xs">
              {rec.lessSureBecause.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="pt-gutter-xs pb-gutter-md flex flex-col gap-gutter-sm">
        <button type="button" onClick={savePlan} className="btn-primary" aria-live="polite">
          {saved ? (
            <>
              <Icon name="check_circle" className="text-xl" />
              <span>Saved to your farm plan</span>
            </>
          ) : (
            <span>I&apos;ll try this</span>
          )}
        </button>
        {saved && (
          <Link href={`/check-in/${e.id}`} className="tap text-center min-h-12 inline-flex items-center justify-center font-label text-label-md text-light-primary underline underline-offset-4">
            Tell me how it&apos;s going
          </Link>
        )}
        <Link href="/expert" className="btn-outline">
          <Icon name="support_agent" className="text-xl" />
          <span>Talk to an expert</span>
        </Link>
      </footer>
    </div>
  );
}
