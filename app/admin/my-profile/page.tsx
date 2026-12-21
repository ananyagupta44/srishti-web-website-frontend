"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { pretty } from "@/lib/admin";
import type { User } from "@/lib/auth";

interface Profile {
  user: User; department: string; designation: string; employmentType: string;
  shift: string; joiningDate: string; description?: string; active: boolean;
}

export default function Page() {
  const [profile, setProfile] = useState<Profile>();
  const [error, setError] = useState("");
  useEffect(() => {
    let ignore = false;
    api<Profile>("/employees/my").then(data => {
      if (!ignore) setProfile(data);
    }).catch(e => {
      if (!ignore) setError(e instanceof ApiError && e.status === 404 ? "No employee profile is linked to this account." : "Could not load your employee profile.");
    });
    return () => { ignore = true; };
  }, []);
  return <>
    <h1 className="font-display text-4xl text-navy-700">My staff profile</h1>
    {profile ? <section className="mt-6 rounded-2xl bg-white p-6 ring-1 ring-navy-700/10">
      <h2 className="font-display text-3xl text-navy-700">{profile.user.name}</h2>
      <p>{profile.designation} · {profile.department}</p>
      <dl className="my-6 grid gap-4 sm:grid-cols-2">
        {[
          ["Phone", profile.user.phone], ["Email", profile.user.email], ["Employment", pretty(profile.employmentType)],
          ["Shift", pretty(profile.shift)], ["Joined", profile.joiningDate], ["Status", profile.active ? "Active" : "Inactive"],
        ].map(([label, value]) => <div key={label}><dt className="text-xs uppercase text-ink/60">{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <p>{profile.description}</p>
    </section> : <p role="status" className="mt-6">{error || "Loading profile…"}</p>}
  </>;
}
