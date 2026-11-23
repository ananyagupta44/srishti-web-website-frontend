const BARS = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 1, 1, 4, 2, 1, 3]; // decorative only

export default function Ticket({ rows, patient, sent, stamp }: {
  rows: { label: string; value?: string }[]; patient?: string; sent: boolean; stamp?: string;
}) {
  const label = "text-[11px] font-semibold uppercase tracking-widest text-ink/50";
  return (
    <aside aria-label="Your appointment" className="mx-auto w-full max-w-sm lg:ml-auto lg:mr-0 lg:sticky lg:top-32">
      <div className="relative overflow-hidden rounded-3xl bg-white text-ink shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between bg-lilac-500 px-6 py-4 text-navy-900">
          <span className="font-display text-2xl font-bold">Srishti Hospital</span>
          <span className="text-[11px] font-semibold uppercase tracking-widest">Your visit</span>
        </div>

        <dl className="space-y-4 px-6 py-6">
          {rows.map(r => (
            <div key={r.label}>
              <dt className={label}>{r.label}</dt>
              {/* key on the value replays the animation whenever it changes */}
              <dd key={r.value ?? "empty"} className={`animate-rise font-display text-2xl leading-tight ${r.value ? "text-navy-700" : "text-ink/30"}`}>
                {r.value || "—"}
              </dd>
            </div>
          ))}
        </dl>

        {/* Perforation. The notches match the page background (navy-900). */}
        <div className="relative">
          <span aria-hidden="true" className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-navy-900" />
          <span aria-hidden="true" className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-navy-900" />
          <div className="mx-6 border-t-2 border-dashed border-navy-700/25" />
        </div>

        <div className="flex items-end justify-between gap-4 px-6 py-5">
          <div className="min-w-0">
            <p className={label}>Patient</p>
            <p className="truncate font-semibold text-navy-700">{patient || "Not logged in yet"}</p>
          </div>
          <div aria-hidden="true" className="flex h-12 items-end gap-[2px]">
            {BARS.map((w, i) => <span key={i} className="bg-navy-900" style={{ width: w, height: `${55 + ((i * 37) % 45)}%` }} />)}
          </div>
        </div>

        {sent && (
          <div role="status" className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/60">
            <span className="animate-rise -rotate-12 rounded-lg border-4 border-lilac-600 bg-white px-5 py-2 text-center font-display text-5xl font-bold uppercase text-lilac-600">
              {stamp ?? "Confirmed"}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}