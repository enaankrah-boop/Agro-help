"use client";

import Link from "next/link";
import { useMemo } from "react";
import { appConfig } from "@/config/app.config";
import { BackButton, ConfidenceBadge, CropBadge, Icon, ListenButton, SampleDataBanner } from "@/components/ui";
import { useProfileOrRedirect } from "@/components/useProfileOrRedirect";
import { useTrackOnce } from "@/components/useTrackOnce";
import { profileSummary, recommend } from "@/lib/engine";

function costLabel(band: number) {
  return appConfig.budgetBands[band]?.label ?? "";
}

function months([a, b]: [number, number]) {
  return a === b ? `${a} mo` : `${a}–${b} mo`;
}

const workLabel = { low: "Low", medium: "Medium", high: "High", daily: "Daily" } as const;

export default function ResultsPage() {
  const { state, update } = useProfileOrRedirect();
  const profile = state.profile;
  const result = useMemo(() => (profile ? recommend(profile) : null), [profile]);
  // Spec Section 5 traceability: what was shown, with scores. No personal details.
  useTrackOnce(profile ? JSON.stringify(profile) : null, "recommendations_shown", undefined, () => ({
    zone: profile?.zone,
    land: profile?.land,
    water: profile?.water,
    budget: profile?.budget,
    goal: profile?.goal,
    provenance: profile?.provenance,
    shown: result?.recommendations.map((r) => ({ id: r.enterprise.id, score: r.score, confidence: r.confidence })) ?? [],
    noOptionsReason: result?.noOptionsReason ?? null,
  }));
  if (!profile || !result) return null;

  const detailed = state.detailed;
  const skipped = Object.values(profile.provenance).filter((v) => v === "default").length;
  const spoken =
    result.recommendations.length > 0
      ? `Good options for your farm. ${result.recommendations.map((r, i) => `${i + 1}. ${r.enterprise.name}. ${r.whyItFits}`).join(" ")}`
      : `I couldn't find a good match. ${result.noOptionsReason ?? ""}`;

  return (
    <div className="min-h-dvh px-page-margin py-gutter-md flex flex-col gap-gutter-md">
      <header className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <BackButton href="/chat" label="Back to Chat" />
          <div role="group" aria-label="View detail level" className="inline-flex items-center p-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant">
            {[false, true].map((d) => (
              <button
                key={String(d)}
                type="button"
                aria-pressed={detailed === d}
                onClick={() => update({ detailed: d })}
                className={`tap min-h-12 px-gutter-md rounded-full font-label text-label-md ${
                  detailed === d ? "bg-light-primary text-light-on-primary" : "bg-transparent text-light-on-surface-variant"
                }`}
              >
                {d ? "Detailed" : "Simple"}
              </button>
            ))}
          </div>
          <ListenButton text={spoken} label="Listen to options" />
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface text-balance">Good options for your farm</h1>
          <Link
            href="/my-farm"
            aria-label="Change my farm details"
            className="tap self-start flex items-start gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg bg-light-surface-container-low border border-light-outline-variant"
          >
            <span className="font-label text-label-md text-light-on-surface tabular-nums">{profileSummary(profile)}</span>
            <Icon name="edit" className="text-xl text-light-primary shrink-0" />
          </Link>
        </div>
        <SampleDataBanner />
        {skipped > 0 && (
          <div role="note" className="rounded-lg bg-light-surface-container border border-light-outline-variant px-gutter-md py-gutter-sm flex items-start gap-gutter-sm">
            <Icon name="info" className="text-xl text-light-on-surface-variant shrink-0" />
            <p className="font-body text-body-md text-light-on-surface-variant">
              You skipped {skipped === 1 ? "a question" : "some questions"}, so I&apos;m less sure.{" "}
              <Link href="/my-farm" className="font-label text-light-primary underline underline-offset-4">
                Add your answers
              </Link>{" "}
              for better advice.
            </p>
          </div>
        )}
      </header>

      <main className="flex flex-col gap-gutter-md">
        {result.recommendations.length === 0 && (
          <article className="card flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg">I couldn&apos;t find a good match</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {result.noOptionsReason} A little more money or a water source can open up more choices. An extension officer can help you look at other options.
            </p>
            <Link href="/chat" className="btn-primary min-h-12">
              Change my answers
            </Link>
            <Link href="/expert" className="btn-outline min-h-12">
              Talk to an expert
            </Link>
          </article>
        )}

        {result.recommendations.map((r) => {
          const e = r.enterprise;
          return (
            <article key={e.id} className="card flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <CropBadge icon={e.icon} type={e.type} />
                  <h2 className="font-title text-title-lg text-light-on-surface">{e.name}</h2>
                </div>
                <ConfidenceBadge level={r.confidence} />
              </header>

              <div className="flex flex-col gap-gutter-sm">
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  <span className="font-label text-light-on-surface">Why it fits you: </span>
                  {r.whyItFits}
                </p>
                {detailed && (
                  <>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{e.detailNote}</p>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      <span className="font-label text-light-on-surface">Watch out for: </span>
                      {e.watchOut}
                    </p>
                  </>
                )}

                <dl className="grid grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                  <div className="flex flex-col">
                    <dt className="font-label text-label-md text-light-on-surface-variant">Cost to start</dt>
                    <dd className="font-body text-body-md text-light-on-surface">{costLabel(e.costBand)}</dd>
                  </div>
                  <div className="flex flex-col">
                    <dt className="font-label text-label-md text-light-on-surface-variant">First income</dt>
                    <dd className="font-body text-body-md text-light-on-surface tabular-nums">{months(e.monthsToIncome)}</dd>
                  </div>
                  <div className="flex flex-col">
                    <dt className="font-label text-label-md text-light-on-surface-variant">Work level</dt>
                    <dd className="font-body text-body-md text-light-on-surface">{workLabel[e.labour]}</dd>
                  </div>
                </dl>
              </div>

              <Link href={`/option/${e.id}`} className="btn-primary min-h-12">
                <span>Explore</span>
                <Icon name="arrow_forward" className="text-xl" />
              </Link>
            </article>
          );
        })}

        {result.recommendations.length > 1 && detailed && (
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {result.recommendations[0].enterprise.name} is the strongest match for what you told me. Tap Explore to see the first steps and the risks.
          </p>
        )}
      </main>

      <footer className="pt-gutter-xs pb-gutter-md text-center">
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">General advice. Check big decisions with your extension officer.</p>
      </footer>
    </div>
  );
}
