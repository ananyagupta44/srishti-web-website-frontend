import { redirect } from "next/navigation";
import { webFallbackForAppPath } from "@/lib/appLinking";

type Props = { params: Promise<{ path?: string[] }> };

// The root layout header reads usePathname(). This catch-all route has no
// build-time params, so allow it to block during prerender.
export const instant = false;

/** Universal-link prefix `/app/*` — mobile opens the native app; browser gets a web fallback. */
export default async function AppDeepLinkFallback({ params }: Props) {
  const { path = [] } = await params;
  redirect(webFallbackForAppPath(path.join("/")));
}