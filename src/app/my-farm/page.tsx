"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { appConfig } from "@/config/app.config";
import { BackButton, ChoiceButton, ConfidenceBadge, CropBadge, Icon, ListenButton, Sheet } from "@/components/ui";
import { getEnterprise } from "@/lib/catalogue";
import { matchZone } from "@/lib/engine";
import { questions } from "@/lib/intake";
import { useApp } from "@/lib/store";
import type { FarmProfile } from "@/lib/types";

type Field = "location" | "land" | "water" | "budget" | "goal" | "currentCrops";

const labels: Record<Field, string> = {
  location: "Location",
  land: "Land size",
  water: "Water source",
  budget: "Budget",
  goal: "Goal",
  currentCrops: "Current crops",
};

function display(p: FarmProfile, f: Field): string {
  switch (f) {
    case "location":
      return p.locationText || "Not given";
    case "currentCrops":
      return p.currentCrops || "Not given";
    default: {
      const q = questions.find((x) => x.key === f)!;
      const v = p[f];
      const label = q.options.find((o) => o.value === v)?.label ?? String(v);
      return p.provenance[f] === "default" ? `${label} (guess)` : label;
    }
  }
}

function timeAgo(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 14) return `${days} days ago`;
  return `${Math.floor(days / 7)} weeks ago`;
}

export default function MyFarmPage() {
  const router = useRouter();
  const { state, hydrated, update, deleteAll } = useApp();
  const [editing, setEditing] = useState<Field | null>(null);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const p = state.profile;

  if (!hydrated) return null;

  function open(f: Field) {
    setEditing(f);
    if (p && (f === "location" || f === "currentCrops")) setText(f === "location" ? p.locationText : p.currentCrops);
  }

  function setValue(f: Field, value: string) {
    if (!p) return;
    let next: FarmProfile;
    if (f === "location") {
      const zone = matchZone(value);
      next = {
        ...p,
        locationText: value,
        zone: zone ?? appConfig.defaultZone,
        provenance: { ...p.provenance, location: zone ? "given" : "default" },
      };
    } else if (f === "currentCrops") {
      next = { ...p, currentCrops: value };
    } else {
      next = { ...p, [f]: value, provenance: { ...p.provenance, [f]: "given" } } as FarmProfile;
    }
    update({ profile: next });
    setEditing(null);
  }

  function download() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "agrohelp-my-farm.json";
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Your farm details were downloaded.");
  }

  async function onDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setStatus("Tap again to delete all your saved farm details. This cannot be undone.");
      return;
    }
    setStatus("Deleting...");
    const ok = await deleteAll();
    if (ok) router.push("/");
    else {
      setConfirmDelete(false);
      setStatus("I couldn't reach the server to delete your details. Check your connection and try again.");
    }
  }

  const fields: Field[] = ["location", "land", "water", "budget", "goal", "currentCrops"];
  const q = editing && editing !== "location" && editing !== "currentCrops" ? questions.find((x) => x.key === editing) : null;

  return (
    <div className="min-h-dvh px-page-margin py-gutter-md flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <BackButton />
          {p && (
            <ListenButton text={`My farm. ${fields.map((f) => `${labels[f]}: ${display(p, f)}.`).join(" ")}`} label="Listen to my farm details" withText />
          )}
        </div>
        <div className="flex items-center gap-gutter-sm">
          <div className="w-12 h-12 shrink-0 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
            <Icon name="agriculture" />
          </div>
          <h1 className="font-headline text-headline-lg-mobile">My farm</h1>
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {state.consent === "remember" ? "Saved on this phone and on our secure server." : "Kept for this chat only. Nothing is saved after you close the app."}
        </p>
      </header>

      <main className="flex flex-col gap-gutter-lg">
        {!p ? (
          <section className="card flex flex-col gap-gutter-md">
            <p className="font-body text-body-lg">No farm details yet.</p>
            <Link href="/chat" className="btn-primary min-h-12">
              Answer a few questions
            </Link>
          </section>
        ) : (
          <section aria-labelledby="saved-details" className="flex flex-col gap-gutter-sm">
            <h2 id="saved-details" className="font-title text-title-lg">
              Saved details
            </h2>
            <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant divide-y divide-light-outline-variant overflow-hidden">
              {fields.map((f) => (
                <div key={f} className="p-gutter-md flex items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs min-w-0">
                    <span className="font-label text-label-md text-light-on-surface-variant">{labels[f]}</span>
                    <span className="font-body text-body-md">{display(p, f)}</span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Edit ${labels[f]}`}
                    onClick={() => open(f)}
                    className="tap inline-flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-light-surface-container-low text-light-primary"
                  >
                    <Icon name="edit" className="text-xl" />
                  </button>
                </div>
              ))}
            </div>
            <Link href="/results" className="btn-primary min-h-12 mt-gutter-sm">
              See options for these details
            </Link>
          </section>
        )}

        {state.plans.length > 0 && (
          <section aria-labelledby="past-recs" className="flex flex-col gap-gutter-sm">
            <h2 id="past-recs" className="font-title text-title-lg">
              My plans
            </h2>
            {state.plans.map((plan) => {
              const e = getEnterprise(plan.id);
              if (!e) return null;
              return (
                <div key={plan.id} className="card p-0 overflow-hidden">
                  <Link href={`/option/${e.id}`} className="tap min-h-14 p-gutter-md flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <CropBadge icon={e.icon} type={e.type} />
                      <div className="flex flex-col">
                        <span className="font-title text-title-md">{e.name}</span>
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          {plan.confidence} match · {timeAgo(plan.savedAt)}
                        </span>
                      </div>
                    </div>
                    <Icon name="chevron_right" className="text-2xl text-light-on-surface-variant" />
                  </Link>
                  <Link
                    href={`/check-in/${e.id}`}
                    className="tap flex items-center gap-gutter-xs px-gutter-md py-gutter-sm border-t border-light-outline-variant font-label text-label-md text-light-primary min-h-12"
                  >
                    <Icon name="forum" className="text-xl" />
                    {state.checkIns[e.id] ? "Update how it's going" : "Tell me how it's going"}
                  </Link>
                </div>
              );
            })}
          </section>
        )}

        <section aria-labelledby="your-data" className="flex flex-col gap-gutter-sm pb-gutter-md">
          <h2 id="your-data" className="font-title text-title-lg">
            Your data
          </h2>
          <button type="button" onClick={download} className="btn-outline">
            <Icon name="description" className="text-xl" />
            <span>Download my data</span>
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="tap w-full min-h-14 px-gutter-lg py-gutter-md rounded-full bg-light-error text-light-on-error font-label text-label-lg flex items-center justify-center gap-gutter-sm"
          >
            <Icon name="delete" className="text-xl" />
            <span>{confirmDelete ? "Yes, delete everything" : "Delete my data"}</span>
          </button>
          {status && (
            <p role="status" className="font-body text-body-md text-light-on-surface-variant text-center pt-gutter-xs">
              {status}
            </p>
          )}
        </section>
      </main>

      <Sheet open={editing !== null} title={editing ? `Edit ${labels[editing].toLowerCase()}` : ""} onClose={() => setEditing(null)}>
        {q && p ? (
          <div className="flex flex-col gap-gutter-sm">
            {q.options.map((o) => (
              <ChoiceButton
                key={o.value}
                label={o.label}
                selected={p[q.key as "land"] === o.value}
                trailing={p[q.key as "land"] === o.value ? "check_circle" : null}
                onClick={() => setValue(editing!, o.value)}
              />
            ))}
          </div>
        ) : (
          <form
            className="flex flex-col gap-gutter-md"
            onSubmit={(e) => {
              e.preventDefault();
              setValue(editing!, text.trim());
            }}
          >
            <input
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={editing === "location" ? "e.g. Near Tamale" : "e.g. Maize, groundnuts"}
              className="w-full min-h-12 px-gutter-md py-gutter-sm rounded-lg bg-light-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            />
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button type="button" onClick={() => setEditing(null)} className="tap min-h-12 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-lg">
                Cancel
              </button>
              <button type="submit" className="tap min-h-12 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg">
                Save
              </button>
            </div>
          </form>
        )}
      </Sheet>
    </div>
  );
}
