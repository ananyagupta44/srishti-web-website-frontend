"use client";
import { useRef } from "react";

export default function OtpInput({ value, onChange, onComplete, disabled, invalid }: {
  value: string; onChange: (v: string) => void; onComplete?: (v: string) => void; disabled?: boolean; invalid?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => refs.current[Math.max(0, Math.min(5, i))]?.focus();

  // Writes digits starting at box i. Handles one typed digit, a pasted code, or an SMS autofill.
  function put(i: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (!clean) return;
    const next = (value.slice(0, i) + clean + value.slice(i + clean.length)).slice(0, 6);
    onChange(next);
    focus(i + clean.length);
    if (next.length === 6) onComplete?.(next);
  }

  return (
    <div role="group" aria-label="6-digit code" className="flex gap-2 sm:gap-3">
      {Array.from({ length: 6 }, (_, i) => (
        <input key={i} ref={el => { refs.current[i] = el; }} value={value[i] ?? ""} disabled={disabled}
          inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} autoFocus={i === 0}
          aria-label={`Digit ${i + 1} of 6`} aria-invalid={invalid}
          onFocus={e => e.target.select()}
          onChange={e => {
            const v = e.target.value.replace(/\D/g, "");
            if (!v) onChange(value.slice(0, i) + value.slice(i + 1));
            else put(i, v);
          }}
          onKeyDown={e => {
            if (e.key === "Backspace" && !value[i] && i > 0) { e.preventDefault(); onChange(value.slice(0, i - 1)); focus(i - 1); }
            else if (e.key === "ArrowLeft") focus(i - 1);
            else if (e.key === "ArrowRight") focus(i + 1);
          }}
          onPaste={e => {
            e.preventDefault();
            const t = e.clipboardData.getData("text");
            put(t.replace(/\D/g, "").length >= 6 ? 0 : i, t);
          }}
          className={`h-14 w-full min-w-0 rounded-xl border text-center font-display text-3xl font-bold text-navy-700 outline-none transition focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200 disabled:opacity-60 ${
            invalid ? "border-red-600" : value[i] ? "border-navy-700 bg-white" : "border-navy-700/20 bg-lilac-50/50"}`} />
      ))}
    </div>
  );
}