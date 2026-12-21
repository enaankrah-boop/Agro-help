"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BackButton, BrandMark, Bubble, ChoiceButton, ListenButton, MessageBar } from "@/components/ui";
import { profileSummary } from "@/lib/engine";
import { applyAnswer, finishDraft, matchOption, questions, type Draft } from "@/lib/intake";
import { useApp } from "@/lib/store";

type Msg = { from: "bot" | "farmer"; text: string };

const SUMMARY_STEP = questions.length; // after the 5 questions
const RETURNING_STEP = -1;

export default function ChatPage() {
  const router = useRouter();
  const { state, hydrated, update, track } = useApp();
  const [step, setStep] = useState(0);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState<Draft>({ provenance: {} });
  const started = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);

  // First message: welcome back a returning farmer, or ask question 1.
  useEffect(() => {
    if (!hydrated || started.current) return;
    started.current = true;
    if (state.profile) {
      setStep(RETURNING_STEP);
      setMsgs([{ from: "bot", text: `Welcome back! I still have your farm details:\n${profileSummary(state.profile)}.` }]);
    } else {
      setMsgs([{ from: "bot", text: questions[0].ask }]);
      track("intake_started");
    }
  }, [hydrated, state.profile, track]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, step]);

  function restart() {
    track("intake_started");
    setDraft({ provenance: {} });
    setStep(0);
    setMsgs((m) => [...m, { from: "bot", text: questions[0].ask }]);
  }

  function answer(value: string | null, shown: string) {
    if (step === RETURNING_STEP) return;
    if (step === SUMMARY_STEP) return;
    const q = questions[step];
    const { draft: next, note } = applyAnswer(draft, q.key, value);
    setDraft(next);
    const add: Msg[] = [{ from: "farmer", text: shown }];
    if (note) add.push({ from: "bot", text: note });
    const nextStep = step + 1;
    if (nextStep < questions.length) {
      add.push({ from: "bot", text: questions[nextStep].ask });
    } else {
      const p = finishDraft(next, state.profile?.currentCrops ?? "");
      const where = p.locationText ? `Near ${p.locationText.replace(/^near\s+/i, "")}` : "Place not given";
      add.push({ from: "bot", text: `So: ${where} · ${profileSummary(p)}.\nIs that right?` });
    }
    setMsgs((m) => [...m, ...add]);
    setStep(nextStep);
  }

  function onTyped(text: string) {
    if (step === RETURNING_STEP || step === SUMMARY_STEP) {
      setMsgs((m) => [...m, { from: "farmer", text }, { from: "bot", text: "Please tap one of the answers below." }]);
      return;
    }
    const q = questions[step];
    if (q.freeText) return answer(text, text);
    const opt = matchOption(q, text);
    if (opt) return answer(opt.value, opt.label);
    setMsgs((m) => [...m, { from: "farmer", text }, { from: "bot", text: "Sorry, I didn't catch that. Please tap one of the answers below." }]);
  }

  function confirm() {
    const profile = finishDraft(draft, state.profile?.currentCrops ?? "");
    update({ profile });
    track("intake_completed", undefined, {
      skipped: Object.values(profile.provenance).filter((v) => v === "default").length,
    });
    router.push("/results");
  }

  const lastBot = [...msgs].reverse().find((m) => m.from === "bot")?.text ?? "";
  const progressStep = Math.min(Math.max(step + 1, 1), questions.length);
  const q = step >= 0 && step < questions.length ? questions[step] : null;

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-page-margin pt-gutter-sm pb-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <BackButton href="/" label="Back to Welcome" />
          <BrandMark small />
          <ListenButton text={lastBot} label="Listen to last question" />
        </div>
        {step >= 0 && (
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              {step === SUMMARY_STEP ? "Almost done" : `Step ${progressStep} of ${questions.length}`}
            </span>
            <div
              className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden"
              role="progressbar"
              aria-valuenow={step === SUMMARY_STEP ? questions.length : progressStep}
              aria-valuemin={1}
              aria-valuemax={questions.length}
            >
              <div
                className="h-full rounded-full bg-light-primary transition-all duration-surface-enter"
                style={{ width: `${((step === SUMMARY_STEP ? questions.length : progressStep) / questions.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md" aria-live="polite">
        {msgs.map((m, i) => (
          <Bubble key={i} from={m.from} large={m.from === "bot" && i === msgs.length - 1}>
            {m.text}
          </Bubble>
        ))}

        {q && (
          <section aria-label="Answer options" className="flex flex-col gap-gutter-sm pt-gutter-xs">
            {q.options.map((o) => (
              <ChoiceButton key={o.value} label={o.label} onClick={() => answer(o.value, o.label)} />
            ))}
            {q.freeText && (
              <p className="font-body text-body-md text-light-on-surface-variant text-center">Or type your town below.</p>
            )}
            <div className="flex justify-center pt-gutter-xs">
              <button
                type="button"
                onClick={() => answer(null, "Skip")}
                className="tap min-h-12 px-gutter-md py-gutter-sm rounded-full font-label text-label-md text-light-on-surface-variant underline underline-offset-4"
              >
                Skip
              </button>
            </div>
          </section>
        )}

        {step === SUMMARY_STEP && (
          <section aria-label="Confirm your answers" className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <ChoiceButton label="Yes, show my options" onClick={confirm} />
            <ChoiceButton label="Start again" trailing="refresh" onClick={restart} />
          </section>
        )}

        {step === RETURNING_STEP && (
          <section aria-label="Continue" className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <ChoiceButton label="Show my options" onClick={() => router.push("/results")} />
            <ChoiceButton label="Answer the questions again" trailing="refresh" onClick={restart} />
            <ChoiceButton label="See my farm details" trailing="agriculture" onClick={() => router.push("/my-farm")} />
          </section>
        )}
        <div ref={endRef} />
      </main>

      <MessageBar onSend={onTyped} />
    </div>
  );
}
