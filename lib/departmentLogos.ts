// lib/departmentLogos.ts

const DEPT_LOGO_FILES: Array<{ match: RegExp; file: string }> = [
  {
    match: /burn|plastic|reconstruct/i,
    file: "Burn, Plastics & Reconstructive Surgery Logo.png",
  },
  {
    match: /paediatr|pediatr|neonat/i,
    file: "Caring Paediatrics & Neonatology Emblem.png",
  },
  {
    match: /chest|pulmon|respirat/i,
    file: "Chest Physician Department Emblem.png",
  },
  {
    match: /psycholog|mental|psychiatr/i,
    file: "Department of Psychology Logo.png",
  },
  {
    match: /urolog/i,
    file: "Department of Urology Logo.png",
  },
  {
    match: /\bent\b|ear|nose|throat/i,
    file: "Ear, Nose & Throat Surgery Logo.png",
  },
  {
    match: /general.*surg|laparoscop/i,
    file: "General & Laparoscopic Surgery Emblem.png",
  },
  {
    match: /general medicine|internal medicine/i,
    file: "General Medicine Department Emblem.png",
  },
  {
    match: /gyn|obstet/i,
    file: "Gynaecology and Obstetrics Logo.png",
  },

  // --- Replace the filenames below with the exact names in public/departments/ ---
  {
    match: /dent/i,
    file: "Modern Department of Dentistry Logo.png", // TODO: exact filename
  },
  {
    match: /dermat|skin/i,
    file: "Modern Dermatology Emblem Logo.png", // TODO: exact filename
  },
  {
    match: /neuro|spine/i,
    file: "Neuro & Spine Surgery Emblem.png", // TODO: exact filename
  },
  {
    match: /ortho|joint|bone/i,
    file: "Orthopedic Care Logo with Knee Icon.png", // TODO: exact filename
  },
  {
    match: /physio|rehab/i,
    file: "Physiotherapy Rehab Emblem.png", // TODO: exact filename
  },
  {
    match: /vascular/i,
    file: "Vascular Surgery Medical Emblem.png", // TODO: exact filename
  },
];

export function resolveDeptLogo(name: string, imageUrl?: string | null): string | undefined {
  if (imageUrl?.trim()) return imageUrl.trim();
  const entry = DEPT_LOGO_FILES.find((item) => item.match.test(name));
  if (entry) {
    return `/departments/${encodeURIComponent(entry.file)}`;
  }
  return undefined;
}