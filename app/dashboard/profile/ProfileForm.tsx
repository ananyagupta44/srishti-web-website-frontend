"use client";
import { useState } from "react";
import { Field, Icons } from "@/components/AuthShell";
import { api, ApiError } from "@/lib/api";
import { useAuth, type User } from "@/lib/auth";

export default function ProfileForm() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [errs, setErrs] = useState<{ name?: string; email?: string }>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  const dirty = name.trim() !== user.name || email.trim() !== user.email;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const v: typeof errs = {};
    if (name.trim().length < 2) v.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) v.email = "Enter a valid email address.";
    setErrs(v); setMsg(null);
    if (Object.keys(v).length) return;

    setBusy(true);
    try {
      // PUT /api/users/me takes name and email. The mobile number is the login, so it cannot be changed here.
      const res = await api<Partial<User> | null>("/users/me", { method: "PUT", body: JSON.stringify({ name: name.trim(), email: email.trim() }) });
      updateUser({ ...user, name: name.trim(), email: email.trim(), ...(res ?? {}) });
      setMsg({ ok: true, text: "Your details were saved." });
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrs(err.fields);
          else setMsg({ ok: false, text: err instanceof ApiError && err.status === 409 ? "That email is already used by another account." : err instanceof ApiError ? err.message : "We could not save your details. Please try again." });
    } finally { setBusy(false); }
  }

  return (
    <>
      <h1 className="font-display text-5xl font-bold leading-none text-navy-700">My profile</h1>
      <p className="mt-2 text-ink/70">Keep your details up to date so we can reach you about your visits.</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 max-w-xl rounded-3xl bg-white p-7 ring-1 ring-navy-700/10">
        <h2 className="mb-5 font-display text-3xl font-bold text-navy-700">Personal details</h2>
        <Field label="Full name" icon={Icons.user} autoComplete="name" value={name} onChange={e => setName(e.target.value)} error={errs.name} />
        <Field label="Email" type="email" icon={Icons.mail} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} error={errs.email} />
        <Field label="Mobile number" icon={Icons.phone} value={user.phone ?? ""} readOnly aria-readonly="true" />
        <p className="-mt-2 mb-5 text-sm text-ink/60">Your mobile number is how you log in, so it cannot be changed here.</p>

        {msg && <p role={msg.ok ? "status" : "alert"} className={`mb-4 rounded-xl p-3 text-sm font-medium ${msg.ok ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-800"}`}>{msg.text}</p>}
        <button disabled={busy || !dirty} className="rounded-full bg-navy-700 px-8 py-3 font-semibold text-white transition-colors hover:bg-navy-900 disabled:opacity-50">
          {busy ? "Saving…" : "Save changes"}
        </button>
      </form>
    </>
  );
}