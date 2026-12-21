"use client";

import { useState, type ReactNode } from "react";
import { api, ApiError } from "@/lib/api";

export const control = "block w-full rounded-xl border border-navy-700/25 bg-white px-3 py-2 text-sm text-navy-700 focus:border-lilac-600";
export const primary = "rounded-full bg-navy-700 px-5 py-2 text-sm text-white hover:bg-navy-900 disabled:opacity-60";

interface Props {
  children?: ReactNode;
  label: string;
  request: (data: FormData) => { path: string; method?: string; body?: unknown; confirm?: string };
  saved: (message: string) => void;
  message: string;
}

export default function RecordAction({ children, label, request, saved, message }: Props) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    try {
      const { path, method = "PATCH", body, confirm } = request(new FormData(event.currentTarget));
      if (confirm && !window.confirm(confirm)) return;
      setBusy(true);
      await api(path, { method, body: JSON.stringify(body) });
      saved(message);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not save the change. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="border-t border-navy-700/10 pt-4">
      <fieldset disabled={busy} className="flex flex-wrap items-end gap-3">
        {children}
        <button type="submit" className={primary}>{busy ? "Saving…" : label}</button>
      </fieldset>
      {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
    </form>
  );
}
