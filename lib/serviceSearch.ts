import { getServices, type ServiceItem, type ServiceKind } from "@/lib/data";

// Server-side search over the tests / treatments / packages catalogue, so the browser only ever gets one
// small page of results (20 or so) instead of 1,000+ items.
// Today it filters in memory, because the API has no search of its own. If the backend gains
// ?q= &type= &page= &size= support, replace the body of searchServiceCatalogue() with a fetch.

export interface ServiceQuery { q?: string; type?: ServiceKind; departmentId?: string; letter?: string; page?: number; size?: number }
export interface ServicePage { items: ServiceItem[]; total: number; page: number; size: number }

// Keep the full list in memory for a minute, so typing does not refetch it on every key press.
let cache: { at: number; items: ServiceItem[] } | null = null;
const TTL = 60_000;
async function catalogue(): Promise<ServiceItem[]> {
  if (cache && Date.now() - cache.at < TTL) return cache.items;
  const items = await getServices(true);
  cache = { at: Date.now(), items };
  return items;
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();

export async function searchServiceCatalogue(query: ServiceQuery): Promise<ServicePage> {
  const all = await catalogue();
  const terms = norm(query.q ?? "").split(" ").filter(Boolean);

  let list = all.filter(s =>
    (!query.type || s.type === query.type) &&
    (!query.departmentId || String(s.departmentId) === query.departmentId));

  if (query.letter) {
    const l = query.letter.toLowerCase();
    list = list.filter(s => {
      const first = s.name.trim().charAt(0).toLowerCase();
      return l === "#" ? !/[a-z]/.test(first) : first === l;
    });
  }

  if (terms.length) {
    list = list
      .map(s => {
        const name = norm(s.name);
        const hay = `${name} ${norm(s.description ?? "")}`;
        if (!terms.every(t => hay.includes(t))) return null;
        const rank = name.startsWith(terms[0]) ? 0 : name.includes(terms[0]) ? 1 : 2; // name matches first
        return { s, rank };
      })
      .filter((x): x is { s: ServiceItem; rank: number } => x !== null)
      .sort((a, b) => a.rank - b.rank || a.s.name.localeCompare(b.s.name))
      .map(x => x.s);
  } else {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  }

  const size = Math.min(50, Math.max(1, query.size ?? 20));
  const page = Math.max(0, query.page ?? 0);
  return { items: list.slice(page * size, page * size + size), total: list.length, page, size };
}

export async function getServicesByIds(ids: string[]): Promise<ServiceItem[]> {
  const set = new Set(ids);
  return (await catalogue()).filter(s => set.has(String(s.id)));
}

export async function getServiceCounts(): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const s of await catalogue()) counts[s.type] = (counts[s.type] ?? 0) + 1;
  return counts;
}
