"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from "lucide-react";
import OtpInput from "./OtpInput";
import { Field, Icons } from "@/components/AuthShell";
import { ApiError, MOCK_AUTH } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { checkPhone, completeProfile, requestLoginOtp, requestSignupOtp, verifyLoginOtp, verifySignupOtp } from "@/lib/otp";

type Step = "phone" | "details" | "otp" | "profile";
const ORDER: Record<Step, number> = { phone: 0, details: 1, otp: 2, profile: 3 };
const TRACK = [
  { id: "phone", title: "Your number", text: "We check if you already have an account." },
  { id: "details", title: "A few details", text: "For new patients only." },
  { id: "otp", title: "Verify the code", text: "A 6-digit code by SMS or WhatsApp." },
  { id: "profile", title: "Finish your profile", text: "One last step." },
] as const;

const CODES = [
  { code: "+91", label: "IN" }, { code: "+971", label: "AE" }, { code: "+966", label: "SA" }, { code: "+974", label: "QA" },
  { code: "+968", label: "OM" }, { code: "+44", label: "GB" }, { code: "+1", label: "US" }, { code: "+977", label: "NP" },
];
const NATIONAL_DIGITS: Record<string, number> = {
  "+91": 10, "+971": 9, "+966": 9, "+974": 8, "+968": 8, "+44": 10, "+1": 10, "+977": 10,
};
const RESEND_SECONDS = 60;

const emailOk = (v: string) =>
  v.length <= 254 && /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i.test(v);
const phoneError = (cc: string, d: string) => {
  if (!/^\+[1-9]\d{7,14}$/.test(cc + d)) return "Enter a valid phone number.";
  if (cc === "+91" && !/^[6-9]\d{9}$/.test(d)) return "Enter a valid 10-digit mobile number.";
  return "";
};
function cleanNumber(cc: string, raw: string) {
  let d = raw.replace(/\D/g, "");
  const countryCode = cc.slice(1);
  const hasInternationalPrefix = /^\s*(?:\+|00)/.test(raw);
  if (d.startsWith("00")) d = d.slice(2);
  const hasBareCountryCode = d.length === countryCode.length + NATIONAL_DIGITS[cc];
  if (d.startsWith(countryCode) && (hasInternationalPrefix || hasBareCountryCode)) {
    d = d.slice(countryCode.length);
  }
  const maxDigits = 15 - countryCode.length;
  return d.replace(/^0+/, "").slice(0, maxDigits);
}
const pretty = (cc: string, d: string) => (cc === "+91" && d.length === 10 ? `${cc} ${d.slice(0, 5)} ${d.slice(5)}` : `${cc} ${d}`);

const primary = "mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-navy-700 py-3.5 font-semibold text-white shadow-lg shadow-navy-700/25 transition hover:bg-navy-900 disabled:opacity-60";

export default function OtpFlow({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { user, loading, signIn, updateUser } = useAuth();
  const inFlow = useRef(false);
  const verifyingRef = useRef(false);

  const [step, setStep] = useState<Step>("phone");
  const [flow, setFlow] = useState<"LOGIN" | "SIGNUP" | null>(null);
  const [cc, setCc] = useState("+91");
  const [national, setNational] = useState("");
  const [name, setName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [otpKey, setOtpKey] = useState(0);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const phone = cc + national;
  const nameValue = name ?? (user?.profileCompleted === false ? user.name : "");
  const emailValue = email ?? (user?.profileCompleted === false ? user.email ?? "" : "");
  const visibleStep = user?.profileCompleted === false && step === "phone" ? "profile" : step;

  // Only follow paths on this site, never full URLs (stops redirects to other sites)
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
  const destination = (role: string) => safeNext ?? (role === "PATIENT" ? "/dashboard/appointments" : role === "ADMIN" || role === "RECEPTION" ? "/admin" : "/");

  // Already logged in? Skip the form.
  useEffect(() => {
    if (loading || !user || inFlow.current || user.profileCompleted === false) return;
    if (step !== "profile") router.replace(destination(user.role));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user, step]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  function fail(e: unknown, fallback: string) {
    if (e instanceof ApiError) {
      if (e.fields && Object.keys(e.fields).length) { setErrs(e.fields); return; }
          setError(e.status === 429 ? "Too many attempts. Please wait a minute and try again."
      : e.status === 409 ? "An account with these details already exists. Try logging in, or use a different email."
      : e.message || fallback);
      return;
    }
    setError(fallback);
  }

  async function submitPhone(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setNotice("");
    const v = phoneError(cc, national);
    if (v) { setErrs({ phone: v }); return; }
    setErrs({}); setBusy(true);
    try {
      const res = await checkPhone(phone);
      const action = res.action ?? (res.isExistingUser ? "LOGIN" : "SIGNUP");
      if (action === "ACCOUNT_DELETED") {
        setError(res.message ?? "This account was deleted. Use a different mobile number and email.");
        return;
      }
      if (action === "LOGIN") {
        await requestLoginOtp(phone);
        setFlow("LOGIN"); setStep("otp"); setCooldown(RESEND_SECONDS);
        if (mode === "register") setNotice("You already have an account with this number, so we sent you a login code.");
      } else {
        setFlow("SIGNUP"); setStep("details");
        if (mode === "login") setNotice("We could not find an account for this number. Let's create one.");
      }
    } catch (err) { fail(err, "We could not check this number. Please try again."); }
    finally { setBusy(false); }
  }

  async function submitDetails(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const v: Record<string, string> = {};
    if (nameValue.trim().length < 2) v.name = "Enter your full name.";
    else if (nameValue.trim().length > 100) v.name = "Your name must be 100 characters or fewer.";
    if (emailValue.trim() && !emailOk(emailValue.trim())) v.email = "Enter a valid email address.";
    setErrs(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      await requestSignupOtp({ phone, name: nameValue.trim(), email: emailValue.trim() || undefined });
      setNotice(""); setStep("otp"); setCooldown(RESEND_SECONDS);
    } catch (err) { fail(err, "We could not send the code. Please try again."); }
    finally { setBusy(false); }
  }

  async function verify(code: string) {
    if (busy || verifyingRef.current || code.length !== 6) return;
    verifyingRef.current = true;
    setError(""); setBusy(true); inFlow.current = true;
    try {
      let auth: Awaited<ReturnType<typeof verifyLoginOtp>>;
      try {
        auth = flow === "SIGNUP"
          ? await verifySignupOtp({ phone, otp: code, name: nameValue.trim(), email: emailValue.trim() || undefined })
          : await verifyLoginOtp(phone, code);
      } catch (err) {
        inFlow.current = false;
        setOtp(""); setOtpKey(k => k + 1);
        if (flow === "SIGNUP" && err instanceof ApiError && err.fields && Object.keys(err.fields).length) {
          setErrs(err.fields);
          setStep("details");
        } else if (err instanceof ApiError && [400, 401].includes(err.status)) {
          setError("That code is not right or has expired. Check it and try again.");
        } else {
          fail(err, "We could not verify the code. Please try again.");
        }
        return;
      }

      try {
        const me = await signIn(auth);
        if (me.profileCompleted === false) {
          setName(me.name || nameValue); setEmail(me.email || emailValue); setErrs({}); setNotice(""); setStep("profile");
        } else {
          router.push(destination(me.role));
        }
      } catch (err) {
        inFlow.current = false;
        setOtp(""); setOtpKey(k => k + 1); setCooldown(0);
        setError(err instanceof ApiError
          ? `The code was accepted, but sign-in failed (${err.status}). Please request a new code and try again.`
          : "The code was accepted, but we could not finish signing you in. Please request a new code and try again.");
      }
    } finally {
      verifyingRef.current = false;
      setBusy(false);
    }
  }

  async function resend() {
    if (cooldown > 0 || busy) return;
    setError(""); setBusy(true);
    try {
      if (flow === "SIGNUP") await requestSignupOtp({ phone, name: nameValue.trim(), email: emailValue.trim() || undefined });
      else await requestLoginOtp(phone);
      setCooldown(RESEND_SECONDS); setOtp(""); setOtpKey(k => k + 1); setNotice("A new code is on its way.");
    } catch (err) { fail(err, "We could not resend the code. Please try again."); }
    finally { setBusy(false); }
  }

  async function submitProfile(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const v: Record<string, string> = {};
    if (nameValue.trim().length < 2) v.name = "Enter your full name.";
    else if (nameValue.trim().length > 100) v.name = "Your name must be 100 characters or fewer.";
    if (!emailOk(emailValue.trim())) v.email = "Enter a valid email address.";
    setErrs(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      const me = await completeProfile({ name: nameValue.trim(), email: emailValue.trim(), phone: user?.phone || phone });
      updateUser(me);
      router.push(destination(me.role));
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) setError(err.message || "These details are already registered.");
      else fail(err, "We could not save your details. Please try again.");
    }
    finally { setBusy(false); }
  }

  function changeNumber() {
    setStep("phone"); setFlow(null); setOtp(""); setOtpKey(k => k + 1); setError(""); setNotice(""); setErrs({}); setCooldown(0);
  }

  const cur = ORDER[visibleStep];
  const track = TRACK.filter(t => t.id !== "profile" || visibleStep === "profile");
  const head = {
    phone: mode === "login"
      ? { title: "Welcome back", sub: "Enter your mobile number. We will send a 6-digit code. No password needed." }
      : { title: "Create your account", sub: "Enter your mobile number to get started. No password needed." },
    details: { title: "Nice to meet you", sub: "Tell us a little about yourself so we can set up your account." },
    otp: { title: "Enter the code", sub: `We sent a 6-digit code to ${pretty(cc, national)} by SMS or WhatsApp.` },
    profile: { title: "Complete your profile", sub: "We need a couple more details before you continue." },
  }[visibleStep];
  const q = next ? `?next=${encodeURIComponent(next)}` : "";
  const tab = (on: boolean) => `rounded-full py-2 text-center transition ${on ? "bg-navy-700 text-white shadow" : "text-navy-700 hover:bg-lilac-200"}`;

  return (
    <div className="grid min-h-[calc(100svh-7.5rem)] lg:grid-cols-[1fr_1.15fr]">
      {/* Left: live progress */}
      <aside className="relative hidden overflow-hidden bg-navy-900 p-16 text-white lg:flex lg:flex-col lg:justify-center">
        <div aria-hidden="true" className="animate-spin-slow absolute -left-44 -top-44 h-[580px] w-[580px] rounded-full border-[44px] border-lilac-500/25 border-t-lilac-500/80" />
        <div aria-hidden="true" className="animate-float absolute -bottom-32 -right-24 h-[380px] w-[380px] rounded-full border-[30px] border-lilac-500/30" />
        <div className="relative">
          <h2 className="font-display text-7xl font-bold leading-[0.95]">Just your<br />phone number.</h2>
          <ol className="mt-12 space-y-7">
            {track.map((t, i) => {
              const idx = ORDER[t.id];
              const skipped = t.id === "details" && flow === "LOGIN" && cur > 1;
              const done = idx < cur && !skipped;
              const active = idx === cur;
              return (
                <li key={t.id} aria-current={active ? "step" : undefined}
                  className={`relative flex gap-4 transition-opacity before:absolute before:left-[17px] before:top-10 before:h-[calc(100%-0.25rem)] before:w-px before:bg-white/20 last:before:hidden ${active ? "" : skipped ? "opacity-35" : "opacity-70"}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${done || active ? "border-lilac-500 bg-lilac-500 text-navy-900" : "border-white/30"}`}>
                    {done ? <Check size={16} strokeWidth={3} aria-hidden="true" /> : i + 1}
                  </span>
                  <div>
                    <p className="font-display text-3xl font-bold leading-tight">{t.title}</p>
                    <p className="text-sm text-lilac-200">{skipped ? "Skipped. You already have an account." : t.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-12 flex items-center gap-2 text-sm text-white/70"><ShieldCheck size={18} aria-hidden="true" /> Your number is only used to sign you in and contact you about your care.</p>
        </div>
      </aside>

      {/* Right: the form */}
      <section className="flex items-center justify-center bg-lilac-50 px-4 py-10">
        <div className="w-full max-w-md">
          <div aria-hidden="true" className="mb-6 flex gap-2 lg:hidden">
            {track.map(t => <span key={t.id} className={`h-1.5 flex-1 rounded-full ${ORDER[t.id] <= cur ? "bg-navy-700" : "bg-navy-700/15"}`} />)}
          </div>

          <nav aria-label="Account" className="mb-7 grid grid-cols-2 rounded-full bg-white p-1 text-sm font-semibold ring-1 ring-navy-700/10">
            <Link href={`/login${q}`} aria-current={mode === "login" ? "page" : undefined} className={tab(mode === "login")}>Log in</Link>
            <Link href={`/register${q}`} aria-current={mode === "register" ? "page" : undefined} className={tab(mode === "register")}>Register</Link>
          </nav>

          <div key={visibleStep} className="animate-rise rounded-3xl bg-white p-8 shadow-xl ring-1 ring-navy-700/5">
            <h1 className="font-display text-4xl font-bold leading-tight text-navy-700">{head.title}</h1>
            <p className="mb-6 mt-1 text-ink/70">{head.sub}</p>

            {MOCK_AUTH && <p role="status" className="mb-4 rounded-xl bg-amber-100 p-3 text-sm text-amber-950">Preview mode: a number ending in 0 counts as a new patient. The code is 123456.</p>}
            {notice && <p role="status" className="mb-4 rounded-xl bg-lilac-50 p-3 text-sm font-medium text-navy-700">{notice}</p>}
            {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}

            {visibleStep === "phone" && (
              <form onSubmit={submitPhone} noValidate>
                <label htmlFor="phone" className="mb-1 block text-sm font-semibold text-navy-700">Mobile number</label>
                <div className={`flex rounded-xl border bg-lilac-50/50 transition focus-within:border-lilac-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-lilac-200 ${errs.phone ? "border-red-600" : "border-navy-700/20"}`}>
                  <select aria-label="Country code" value={cc} onChange={e => { setCc(e.target.value); setNational(n => cleanNumber(e.target.value, n)); }}
                    className="rounded-l-xl bg-transparent py-3 pl-3 pr-1 font-semibold text-navy-700 outline-none">
                    {CODES.map(c => <option key={c.code + c.label} value={c.code}>{c.label} {c.code}</option>)}
                  </select>
                  <input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" autoFocus value={national}
                    onChange={e => setNational(cleanNumber(cc, e.target.value))} placeholder="98765 43210" aria-invalid={!!errs.phone}
                    className="min-w-0 flex-1 rounded-r-xl bg-transparent px-3 py-3 text-lg outline-none" />
                </div>
                {errs.phone && <p role="alert" className="mt-1 text-sm text-red-700">{errs.phone}</p>}
                <button disabled={busy} className={primary}>{busy ? "Checking…" : <>Continue <ArrowRight size={18} aria-hidden="true" /></>}</button>
              </form>
            )}

            {visibleStep === "details" && (
              <form onSubmit={submitDetails} noValidate>
                <Field label="Full name" icon={Icons.user} autoComplete="name" autoFocus maxLength={100} value={nameValue} onChange={e => setName(e.target.value)} error={errs.name} />
                <Field label="Email (optional)" type="email" icon={Icons.mail} autoComplete="email" maxLength={254} value={emailValue} onChange={e => setEmail(e.target.value)} error={errs.email} />
                <button disabled={busy} className={primary}>{busy ? "Sending code…" : <>Send me a code <ArrowRight size={18} aria-hidden="true" /></>}</button>
                <button type="button" onClick={changeNumber} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:underline"><ArrowLeft size={16} aria-hidden="true" /> Change number</button>
              </form>
            )}

            {visibleStep === "otp" && (
              <form onSubmit={e => { e.preventDefault(); verify(otp); }}>
                <OtpInput key={otpKey} value={otp} disabled={busy} invalid={!!error}
                  onChange={v => { setOtp(v); if (error) setError(""); }} onComplete={verify} />
                <button disabled={busy || otp.length < 6} className={primary}>{busy ? "Verifying…" : "Verify and continue"}</button>
                <p className="mt-5 text-sm text-ink/70">
                  Did not get a code?{" "}
                  {cooldown > 0
                    ? <span>Resend in {Math.floor(cooldown / 60)}:{String(cooldown % 60).padStart(2, "0")}</span>
                    : <button type="button" onClick={resend} disabled={busy} className="font-semibold text-navy-700 underline">Resend code</button>}
                </p>
                <button type="button" onClick={changeNumber} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:underline"><ArrowLeft size={16} aria-hidden="true" /> Change number</button>
              </form>
            )}

            {visibleStep === "profile" && (
              <form onSubmit={submitProfile} noValidate>
                <Field label="Full name" icon={Icons.user} autoComplete="name" autoFocus maxLength={100} value={nameValue} onChange={e => setName(e.target.value)} error={errs.name} />
                <Field label="Email" type="email" icon={Icons.mail} autoComplete="email" maxLength={254} value={emailValue} onChange={e => setEmail(e.target.value)} error={errs.email} />
                <Field label="Mobile number" icon={Icons.phone} value={user?.phone || phone} readOnly aria-readonly="true" />
                <button disabled={busy} className={primary}>{busy ? "Saving…" : <>Save and continue <ArrowRight size={18} aria-hidden="true" /></>}</button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}