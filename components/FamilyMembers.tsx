"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, UsersRound } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { pretty } from "@/lib/admin";

const path = "/users/me/dependents";
const relationships = ["DAUGHTER", "SON", "SPOUSE", "PARENT", "OTHER"];
export const genders = ["MALE", "FEMALE", "OTHER"];

export function lastBirthDate() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(Date.now() - 86400000);
}

interface Member {
  id: number;
  name: string;
  relationship: string;
  dateOfBirth: string;
  gender: string;
}

// Keep the list tied to the signed-in guardian. Never persist family data in the browser.
export function useFamily(owner?: string | number) {
  const [result, setResult] = useState<{ owner: string | number; members: Member[]; error?: string }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (owner == null) return;
    let active = true;
    api<Member[]>(path, { cache: "no-store" }).then(members => {
      if (!Array.isArray(members)) throw new Error();
      if (active) setResult({ owner, members });
    }).catch(() => {
      if (active) setResult({ owner, members: [], error: "Could not load family members." });
    });
    return () => { active = false; };
  }, [owner, attempt]);

  const current = result?.owner === owner ? result : undefined;
  return {
    members: current?.members,
    error: current?.error,
    retry() { setResult(undefined); setAttempt(a => a + 1); },
    update(members: Member[]) { if (owner != null) setResult({ owner, members }); },
  };
}

type Family = ReturnType<typeof useFamily>;
type Props = {
  family: Family;
  onChange?: () => void;
  picker?: { selected: number | null; select: (id: number | null) => void };
};

const field = "mt-1 block min-h-11 w-full min-w-0 rounded-xl border border-navy-700/25 bg-white px-3 py-2 text-base text-navy-900";
const action = "rounded-full px-3 py-2 text-sm font-medium text-navy-700 hover:bg-lilac-50 hover:underline";

export default function FamilyMembers({ family, onChange, picker }: Props) {
  const { members, error } = family;
  const [editing, setEditing] = useState<Member | "new" | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [notice, setNotice] = useState("");
  const person = editing && editing !== "new" ? editing : null;

  function clear() {
    setEditing(null);
    setRemoving(null);
    setFailure("");
    setNotice("");
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!members || busy) return;
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    if (!name) { setFailure("Enter the patient's name."); return; }
    setBusy(true);
    setFailure("");
    try {
      const saved = await api<Member>(person ? path + "/" + person.id : path, {
        method: person ? "PUT" : "POST",
        body: JSON.stringify({ name, dateOfBirth: data.get("dateOfBirth"), gender: data.get("gender"), relationship: data.get("relationship") }),
      });
      if (!saved?.id) throw new Error();
      family.update(person ? members.map(m => m.id === person.id ? saved : m) : [...members, saved]);
      clear();
      picker?.select(saved.id);
      setNotice(person ? "Profile updated." : "Family member added.");
      onChange?.();
    } catch (err) {
      setFailure(err instanceof ApiError ? err.message : "Could not save the profile. Please try again.");
    } finally { setBusy(false); }
  }

  async function remove() {
    if (!members || !removing || busy) return;
    setBusy(true);
    setFailure("");
    try {
      await api(path + "/" + removing.id, { method: "DELETE" });
      family.update(members.filter(m => m.id !== removing.id));
      clear();
      setNotice("Family member removed.");
      onChange?.();
    } catch (err) {
      setFailure(err instanceof ApiError ? err.message : "Could not remove the profile. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <section className="rounded-2xl bg-white p-5 text-start text-ink ring-1 ring-navy-700/10 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-2xl text-navy-900"><UsersRound size={21} /> Family members</h2>
        {members && !error && !editing && !removing && members.length < 10 && (
          <button type="button" className={action + " inline-flex items-center gap-1 bg-lilac-50"}
            onClick={() => { clear(); picker?.select(null); setEditing("new"); }}>
            <Plus size={16} /> Add member
          </button>
        )}
      </div>
      {!members ? <p role="status" className="mt-3">Loading family members…</p>
        : error ? <p role="alert" className="mt-3">{error} <button type="button" className={action} onClick={family.retry}>Try again</button></p>
        : editing ? (
          <form onSubmit={save} className="mt-4">
            <fieldset disabled={busy} className="grid min-w-0 gap-4 text-sm sm:grid-cols-2">
              <legend className="mb-3 text-ink/70">{person ? "Edit profile" : "Add a patient to your account"}</legend>
              <label className="min-w-0">Full name<input className={field} name="name" autoComplete="off" required defaultValue={person?.name} /></label>
              <label className="min-w-0">Relationship
                <select className={field} name="relationship" required defaultValue={person?.relationship ?? ""}>
                  <option value="">Choose relationship</option>
                  {relationships.map(v => <option key={v} value={v}>{pretty(v)}</option>)}
                </select>
              </label>
              <label className="min-w-0">Date of birth<input type="date" name="dateOfBirth" className={field} required max={lastBirthDate()} defaultValue={person?.dateOfBirth} /></label>
              <label className="min-w-0">Gender
                <select name="gender" className={field} required defaultValue={person?.gender ?? ""}>
                  <option value="">Choose gender</option>
                  {genders.map(v => <option key={v} value={v}>{pretty(v)}</option>)}
                </select>
              </label>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <button type="submit" className="rounded-full bg-navy-700 px-5 py-2.5 text-white hover:bg-navy-900">{busy ? "Saving…" : "Save member"}</button>
                <button type="button" className={action} onClick={clear}>Cancel</button>
              </div>
            </fieldset>
          </form>
        ) : removing ? (
          <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm">
            <p>Remove <strong>{removing.name}</strong> from your account? Their appointments will disappear from your dashboard. The hospital will keep their records.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="rounded-full bg-red-700 px-4 py-2 text-white" disabled={busy} onClick={remove}>Confirm removal</button>
              <button type="button" className={action} disabled={busy} onClick={clear}>Cancel</button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-2 text-sm text-ink/70">{!members.length ? "Add a family member to book on their behalf." : picker ? "Select the patient for this appointment." : "You can book for these patients using your login."} {members.length}/10</p>
            <ul className="mt-3 divide-y divide-navy-700/10">
              {members.map(m => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  {picker ? (
                    <label className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-navy-700/15 p-3 has-checked:border-navy-700 has-checked:bg-lilac-50">
                      <input type="radio" name="familyMember" checked={picker.selected === m.id} onChange={() => picker.select(m.id)} className="size-4 accent-navy-700" />
                      <span>{m.name}<span className="block text-sm text-ink/65">{pretty(m.relationship)} · {m.dateOfBirth}</span></span>
                    </label>
                  ) : (
                    <>
                      <span>{m.name}<span className="block text-sm text-ink/65">{pretty(m.relationship)} · {m.dateOfBirth}</span></span>
                      <div>
                        <button type="button" className={action} onClick={() => { clear(); setEditing(m); }}>Edit</button>
                        <button type="button" className="px-3 py-2 text-sm text-red-700 hover:underline" onClick={() => { clear(); setRemoving(m); }}>Remove</button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      {failure && <p role="alert" className="mt-3 text-sm text-red-700">{failure}</p>}
      {notice && <p role="status" className="mt-3 text-sm text-emerald-800">{notice}</p>}
    </section>
  );
}
