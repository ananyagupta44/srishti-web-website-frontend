// Normalise honorifics and spacing without relying on database IDs.
export const staffName = (name: string) => name.toLowerCase().trim()
  .replace(/^dr\.?\s*/, "").replace(/\s+/g, " ");

export const management = [
  { name: "Dr. Surendra Agrawal", aliases: ["surendra agrawal", "surendra aagrawal", "surendra agarwal"] },
  { name: "Dr. Sushma Agrawal", aliases: ["sushma agrawal", "sushma agarwal", "sushma agarawal"] },
  { name: "Deepak Gupta", aliases: ["deepak gupta", "deepak guupta"] },
];

export function managementIndex(name: string) {
  return management.findIndex(person => person.aliases.includes(staffName(name)));
}

// Only these doctors appear in public lists. Absent profiles leave no empty cards.
const doctorOrder = [
  "sushma agrawal", "surendra agrawal", "pravesh kumar sharma", "babita",
  "ankit sharma", "alok vijay", "alfred joel", "priyanka bansal", "vasundhra",
  "om prakash bhimwal", "gaurav saxena", "ankit agrawal", "surbhi",
  "meena mahendrakumar", "nalini joshi", "giriraj prasad sharma", "prashant kothari",
  "sejal agrawal", "aakansha gora", "megha sharma",
];

export function publicDoctors<T extends { name: string }>(doctors: T[]): T[] {
  const byName = new Map(doctors.map(d => [staffName(d.name), d]));
  return doctorOrder.flatMap(name => {
    const exact = byName.get(name);
    if (exact) return [exact];
    if (name === "meena mahendrakumar") return byName.get("mahendra meena") ?? [];
    if (name !== "alfred joel" && name !== "surbhi") return [];
    const matches = doctors.filter(d => staffName(d.name).startsWith(name + " "));
    return matches.length === 1 ? matches : [];
  });
}

// The employee API currently stores all biography text in description.
export function readBiography(value?: string | null) {
  const text = value?.trim() || "";
  const first = /^Qualifications: ([^\n]+)(?:\r?\n|$)/.exec(text);
  const [description, ...more] = text.slice(first?.[0].length ?? 0).trim().split(/\r?\n\s*\r?\n/);
  return { qualifications: first?.[1].trim() ?? "", description, additionalText: more.join("\n\n") };
}

export function writeBiography(values: Record<string, string>) {
  const qualifications = values.qualifications.trim();
  return [qualifications && "Qualifications: " + qualifications, values.description.trim(), values.additionalText.trim()]
    .filter(Boolean).join("\n\n") || null;
}
