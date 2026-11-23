const TONES = {
  good: "bg-emerald-100 text-emerald-900", warn: "bg-amber-100 text-amber-900", bad: "bg-red-100 text-red-800",
  info: "bg-lilac-200 text-navy-700", muted: "bg-slate-200 text-slate-700",
};

export default function Chip({ tone = "muted", children }: { tone?: keyof typeof TONES; children: React.ReactNode }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-xs ${TONES[tone]}`}>{children}</span>;
}