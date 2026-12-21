"use client";

import { useState } from "react";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { control, primary } from "@/components/admin/RecordAction";
import { stamp, useOptions } from "@/lib/admin";

interface Note {
  id: number; appointmentId: number; doctorName: string; patientName: string;
  createdAt: string; updatedAt?: string; notes: string;
}

export default function Page() {
  const patients = useOptions("/admin/users", u => u.role === "PATIENT" ? { value: u.id, label: u.name } : null);
  const [patient, setPatient] = useState("");
  const cfg: Config<Note> = {
    title: "Visit notes", noun: "visit note", subtitle: "Patient #" + patient + " · Only doctors can write or change notes.",
    listPath: "/visit-notes/patient/" + patient, detailPath: r => "/visit-notes/" + r.id, idOf: r => r.id,
    columns: [
      { label: "Patient", cell: r => r.patientName },
      { label: "Doctor", cell: r => r.doctorName },
      { label: "Appointment", cell: r => "#" + r.appointmentId },
      { label: "Added", cell: r => stamp(r.createdAt) },
    ],
    view: r => <p className="whitespace-pre-wrap break-words">{r.notes}</p>,
  };
  return <>
    <form className="mb-6 flex flex-wrap items-end gap-3" onSubmit={e => {
      e.preventDefault();
      setPatient(String(new FormData(e.currentTarget).get("patient")));
    }}>
      <label>Patient ID<input name="patient" className={control} list="patients" inputMode="numeric" pattern="[1-9][0-9]*" required onChange={() => setPatient("")} /></label>
      <datalist id="patients">{patients?.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}</datalist>
      <button className={primary}>Find notes</button>
    </form>
    {patient ? <ResourceManager key={patient} cfg={cfg} /> : <h1 className="font-display text-4xl text-navy-700">Visit notes</h1>}
  </>;
}
