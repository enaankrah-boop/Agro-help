"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BackButton, Bubble, CropIcon, Icon, ListenButton, MessageBar } from "@/components/ui";
import { getEnterprise } from "@/lib/catalogue";
import { useApp, type CheckIn } from "@/lib/store";

/** Follow-up check-in — spec Section 7 (farmer-reported action and outcome). */
export default function CheckInPage() {
  const { id } = useParams<{ id: string }>();
  const { state, hydrated, update, track } = useApp();
  const e = getEnterprise(id);
  if (!hydrated) return null;
  if (!e)
    return (
      <div className="min-h-dvh px-page-margin py-gutter-md">
        <BackButton />
      </div>
    );

  const ci: CheckIn = state.checkIns[e.id] ?? { notes: [], at: new Date().toISOString() };
  const name = e.name.toLowerCase();

  function save(patch: Partial<CheckIn>) {
    if (patch.progress || patch.useful) track("check_in_saved", e!.id, { progress: patch.progress, useful: patch.useful });
    update((s) => ({
      checkIns: {
        ...s.checkIns,
        [e!.id]: { ...(s.checkIns[e!.id] ?? { notes: [] }), ...patch, at: new Date().toISOString() },
      },
    }));
  }

  const progressOpts = ["Planted it", "Haven't started", "Changed my mind"];
  const usefulOpts = ["Yes", "Somewhat", "No"];
  const done = ci.progress && ci.useful;

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-page-margin py-gutter-sm flex items-center justify-between gap-gutter-sm">
        <BackButton />
        <div className="flex items-center gap-gutter-sm">
          <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
            <CropIcon icon={e.icon} size="sm" />
          </div>
          <span className="font-title text-title-md">{e.name} check-in</span>
        </div>
        <ListenButton text={`How are things going with ${name}? Was the advice useful?`} label="Listen to check-in questions" />
      </header>

      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md" aria-live="polite">
        <Bubble from="bot" large>
          How are things going with {name}?
        </Bubble>
        <section aria-label="Progress options" className="flex flex-col gap-gutter-sm">
          {progressOpts.map((o) => {
            const on = ci.progress === o;
            return (
              <button key={o} type="button" aria-pressed={on} onClick={() => save({ progress: o })} className={`choice ${on ? "choice-on" : "choice-off"}`}>
                <span>{o}</span>
                <Icon name={on ? "check_circle" : "radio_button_unchecked"} className="text-xl text-light-primary" />
              </button>
            );
          })}
        </section>

        <div className="pt-gutter-sm">
          <Bubble from="bot" large>
            Was the advice useful?
          </Bubble>
        </div>
        <section aria-label="Was the advice useful" className="grid grid-cols-3 gap-gutter-sm">
          {usefulOpts.map((o) => {
            const on = ci.useful === o;
            return (
              <button
                key={o}
                type="button"
                aria-pressed={on}
                onClick={() => save({ useful: o })}
                className={`choice justify-center text-center px-gutter-sm ${on ? "choice-on" : "choice-off"}`}
              >
                {o}
              </button>
            );
          })}
        </section>

        {done && (
          <>
            <Bubble from="bot">
              Thank you! This helps me give better advice.
              {ci.progress === "Changed my mind" ? " Would you like to look at other options?" : " You can add a note below, like how the plants look."}
            </Bubble>
            {ci.progress === "Changed my mind" && (
              <Link href="/results" className="btn-outline min-h-12">
                See other options
              </Link>
            )}
            {ci.useful === "No" && (
              <Link href="/expert" className="btn-outline min-h-12">
                <Icon name="support_agent" className="text-xl" />
                Talk to an expert
              </Link>
            )}
          </>
        )}

        {ci.notes.map((n, i) => (
          <Bubble key={i} from="farmer">
            {n}
          </Bubble>
        ))}
        {ci.notes.length > 0 && <Bubble from="bot">Got it, I&apos;ve saved your note.</Bubble>}
      </main>

      <MessageBar label="Add a note" onSend={(t) => save({ notes: [...ci.notes, t] })} />
    </div>
  );
}
