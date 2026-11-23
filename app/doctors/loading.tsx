export default function Loading() {
  return (
    <div role="status" aria-label="Loading doctors" className="mx-auto grid max-w-7xl gap-6 px-4 py-14 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-lilac-50" />)}
    </div>
  );
}