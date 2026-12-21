"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { appConfig } from "@/config/app.config";
import { canListen, canSpeak, listen, speak } from "@/lib/speech";
import type { Confidence, EnterpriseType } from "@/lib/types";

export function Icon({ name, className = "text-2xl" }: { name: string; className?: string }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

const svgPaths: Record<string, React.ReactNode> = {
  maize: (
    <>
      <path d="M12 2c-2.5 3-3.5 7-3.5 11.5 0 3 1.5 5.5 3.5 6.5 2-1 3.5-3.5 3.5-6.5C15.5 9 14.5 5 12 2z" />
      <path d="M8.5 13C5.5 13 4 15.5 4 19c2.5 0 4.5-1 5.5-2.5" />
      <path d="M15.5 13c3 0 4.5 2.5 4.5 6-2.5 0-4.5-1-5.5-2.5" />
      <path d="M12 20v2" />
    </>
  ),
  tomato: (
    <>
      <circle cx="12" cy="14" r="7" />
      <path d="M12 7V4" />
      <path d="M12 7c-1.5-1.5-3.5-1.5-4.5-.5" />
      <path d="M12 7c1.5-1.5 3.5-1.5 4.5-.5" />
    </>
  ),
  chicken: (
    <>
      <path d="M5 14c0-3.5 3-6 7-6 2 0 3.5-1 4.5-3 1 1 1.5 2.5 1.5 4 0 4.5-3.5 8-8 8-3 0-5-1.5-5-3z" />
      <path d="M18 8l2.5 1L18 10.5" />
      <path d="M10 17v4" />
      <path d="M14 16.5V21" />
    </>
  ),
};

/** Crop / animal icon: hand-drawn Stitch SVGs where we have them, Material Symbols otherwise. */
export function CropIcon({ icon, size = "md" }: { icon: string; size?: "sm" | "md" | "lg" }) {
  const px = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-7 h-7" }[size];
  const font = { sm: "text-base", md: "text-2xl", lg: "text-[28px]" }[size];
  if (icon.startsWith("svg:")) {
    return (
      <svg className={px} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {svgPaths[icon.slice(4)]}
      </svg>
    );
  }
  return <Icon name={icon} className={font} />;
}

const typeTone: Record<EnterpriseType, string> = {
  field_crop: "bg-light-primary-container text-light-on-primary-container",
  tree_crop: "bg-light-primary-container text-light-on-primary-container",
  vegetable: "bg-light-secondary-container text-light-on-secondary-container",
  livestock: "bg-light-surface-container text-light-on-surface",
  value_added: "bg-light-secondary-container text-light-on-secondary-container",
};

export function CropBadge({ icon, type, size = "md" }: { icon: string; type: EnterpriseType; size?: "md" | "lg" }) {
  const box = size === "lg" ? "w-14 h-14" : "w-12 h-12";
  return (
    <div className={`${box} shrink-0 rounded-full flex items-center justify-center ${typeTone[type]}`}>
      <CropIcon icon={icon} size={size} />
    </div>
  );
}

const confidenceTone: Record<Confidence, string> = {
  High: "bg-light-primary-container text-light-on-primary-container",
  Medium: "bg-light-secondary-container text-light-on-secondary-container",
  Low: "bg-light-surface-container text-light-on-surface-variant",
};

export function ConfidenceBadge({ level, suffix = "" }: { level: Confidence; suffix?: string }) {
  return (
    <span className={`font-label text-label-md px-gutter-md py-gutter-xs rounded-full whitespace-nowrap ${confidenceTone[level]}`}>
      {level}
      {suffix}
    </span>
  );
}

export function BackButton({ href, label = "Back" }: { href?: string; label?: string }) {
  const router = useRouter();
  const cls =
    "tap inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface";
  if (href)
    return (
      <Link href={href} aria-label={label} className={cls}>
        <Icon name="arrow_back" />
      </Link>
    );
  return (
    <button type="button" aria-label={label} className={cls} onClick={() => router.back()}>
      <Icon name="arrow_back" />
    </button>
  );
}

/** "Listen" button. Hidden on browsers with no speech support. */
export function ListenButton({ text, label, withText = false }: { text: string; label: string; withText?: boolean }) {
  const [supported, setSupported] = useState(false);
  useEffect(() => setSupported(canSpeak()), []);
  if (!supported) return <span className="w-12 h-12" aria-hidden="true" />;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => speak(text)}
      className={`tap inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant ${
        withText ? "min-h-12 px-gutter-md font-label text-label-md" : "w-12 h-12"
      }`}
    >
      <Icon name="volume_up" className={withText ? "text-xl" : "text-2xl"} />
      {withText && <span>Listen</span>}
    </button>
  );
}

export function BrandMark({ small = false }: { small?: boolean }) {
  return (
    <div className="flex items-center gap-gutter-sm">
      <div className={`${small ? "w-8 h-8" : "w-10 h-10"} rounded-full bg-light-primary text-light-on-primary flex items-center justify-center`}>
        <Icon name="eco" className={small ? "text-lg" : "text-2xl"} />
      </div>
      <span className={`font-title ${small ? "text-title-md" : "text-title-lg"} text-light-on-surface`}>{appConfig.appName}</span>
    </div>
  );
}

export function Bubble({ from, children, large = false }: { from: "bot" | "farmer"; children: React.ReactNode; large?: boolean }) {
  const bot = from === "bot";
  return (
    <div className={`flex ${bot ? "justify-start" : "justify-end"}`}>
      <div
        className={`max-w-[85%] rounded-xl p-gutter-md ${
          bot
            ? "rounded-tl-sm bg-light-primary-container text-light-on-primary-container"
            : "rounded-tr-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant"
        }`}
      >
        <p className={`font-body ${large ? "text-body-lg" : "text-body-md"} text-pretty whitespace-pre-line`}>{children}</p>
      </div>
    </div>
  );
}

export function ChoiceButton({
  label,
  selected = false,
  onClick,
  trailing = "arrow_forward",
}: {
  label: string;
  selected?: boolean;
  onClick: () => void;
  trailing?: string | null;
}) {
  return (
    <button type="button" onClick={onClick} className={`choice ${selected ? "choice-on" : "choice-off"}`}>
      <span>{label}</span>
      {trailing && <Icon name={trailing} className="text-xl text-light-primary" />}
    </button>
  );
}

/** Bottom bar: text box + microphone. Mic uses browser speech recognition where available. */
export function MessageBar({ onSend, label = "Type your message" }: { onSend: (text: string) => void; label?: string }) {
  const [value, setValue] = useState("");
  const [listening, setListening] = useState(false);
  const [micOk, setMicOk] = useState(true);
  const [placeholder, setPlaceholder] = useState("Type or tap mic...");
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => setMicOk(canListen()), []);

  function toggleMic() {
    if (!micOk) {
      setPlaceholder("Voice isn't available here. Please type.");
      return;
    }
    if (listening) {
      stopRef.current();
      return;
    }
    setListening(true);
    setPlaceholder("Listening... speak now");
    stopRef.current = listen(
      (text) => setValue(text),
      () => {
        setListening(false);
        setPlaceholder("Type or tap mic...");
      },
    );
  }

  return (
    <footer className="sticky bottom-0 z-20 bg-light-surface border-t border-light-outline-variant px-page-margin py-gutter-sm">
      <form
        className="flex items-center gap-gutter-sm"
        onSubmit={(e) => {
          e.preventDefault();
          const v = value.trim();
          if (v) {
            onSend(v);
            setValue("");
          }
        }}
      >
        <label htmlFor="message-input" className="sr-only">
          {label}
        </label>
        <input
          id="message-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          type="text"
          placeholder={placeholder}
          enterKeyHint="send"
          className="flex-1 min-w-0 min-h-12 px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        />
        {value.trim() ? (
          <button type="submit" aria-label="Send" className="tap w-14 h-14 shrink-0 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
            <Icon name="send" />
          </button>
        ) : (
          <button
            type="button"
            onClick={toggleMic}
            aria-label={listening ? "Stop listening" : "Tap to speak"}
            aria-pressed={listening}
            className={`tap w-14 h-14 shrink-0 rounded-full text-light-on-primary flex items-center justify-center ${
              listening ? "bg-light-secondary" : "bg-light-primary"
            }`}
          >
            <Icon name={listening ? "graphic_eq" : "mic"} />
          </button>
        )}
      </form>
    </footer>
  );
}

export function SampleDataBanner() {
  if (!appConfig.showSampleDataBanner) return null;
  return (
    <div role="note" className="rounded-lg border border-dashed border-light-outline bg-light-surface-container-low px-gutter-md py-gutter-sm flex items-start gap-gutter-sm">
      <Icon name="science" className="text-xl text-light-on-surface-variant shrink-0" />
      <p className="font-body text-body-md text-light-on-surface-variant">Demo advice. Not yet checked by an agronomist.</p>
    </div>
  );
}

/** Bottom sheet used for privacy info and edit dialogs. */
export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end justify-center p-gutter-md" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
      >
        <h2 className="font-title text-title-lg text-light-on-surface">{title}</h2>
        {children}
      </div>
    </div>
  );
}
