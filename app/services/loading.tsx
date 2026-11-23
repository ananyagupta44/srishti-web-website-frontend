export default function Loading() {
  return (
    <div role="status" aria-label="Loading services" className="mx-auto max-w-7xl px-4 py-14">
      <div className="h-40 animate-pulse rounded-3xl bg-lilac-50" />
      <div className="mt-8 space-y-3">
        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-lilac-50" />)}
      </div>
    </div>
  );
}