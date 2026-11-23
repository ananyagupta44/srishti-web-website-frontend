import { useEffect, useState } from "react";
import { api, listOf } from "./api";

export interface Option { value: string | number; label: string }

export const pretty = (s?: string | null) =>
  !s ? "" : s.replace(/_/g, " ").toLowerCase().split(" ").map((w, i) => (i > 0 && ["and", "of", "the"].includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");

// The 12 department names the backend accepts (DepartmentType.java)
export const DEPARTMENT_ENUMS = [
  "OBSTETRICS_AND_GYNAECOLOGY", "FETAL_MEDICINE", "PAEDIATRICS", "DERMATOLOGY_AND_COSMETOLOGY", "ORTHOPAEDICS", "UROLOGY", "PLASTIC_SURGERY",
  "RESPIRATORY_DISEASES_AND_PULMONOLOGY", "GENERAL_MEDICINE_AND_GENERAL_PHYSICIAN_SERVICES", "GASTROENTEROLOGY",
  "LAPAROSCOPIC_AND_MINIMAL_ACCESS_SURGERY", "EMERGENCY_AND_TRAUMA_CARE",
];

export const inr = (n?: number | null) => (n == null ? "—" : `₹${Number(n).toLocaleString("en-IN")}`);

export const stamp = (iso?: string | null) => {
  const d = iso ? new Date(iso) : null;
  return !d || isNaN(+d) ? "—" : d.toLocaleString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
};

/* eslint-disable @typescript-eslint/no-explicit-any */
// Loads the choices for a dropdown. Returns null while loading, or when the account is not allowed to see them.
export function useOptions(path: string, map: (r: any) => Option | null): Option[] | null {
  const [opts, setOpts] = useState<Option[] | null>(null);
  useEffect(() => {
    let off = false;
    api(path).then(r => { if (!off) setOpts(listOf<any>(r).map(map).filter((o): o is Option => !!o)); }).catch(() => { if (!off) setOpts(null); });
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  return opts;
}