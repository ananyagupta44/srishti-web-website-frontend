const btn =
  "flex items-center gap-3 rounded-full bg-white px-5 py-2.5 shadow-sm transition hover:-translate-y-0.5 hover:bg-lilac-200";

import { APP_STORE_URL, PLAY_STORE_URL } from "./appLinks";

export default function StoreButtons() {
  return (
    <div className="space-y-3">
      <a href={PLAY_STORE_URL} aria-label="Get it on Google Play" className={btn}>
        <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
          <polygon points="4,2 4,22 12.6,12" fill="#2196F3" />
          <polygon points="4,2 15.9,9 12.6,12" fill="#34A853" />
          <polygon points="4,22 12.6,12 15.9,15" fill="#EA4335" />
          <polygon points="15.9,9 21,12 15.9,15 12.6,12" fill="#FBBC04" />
        </svg>
        <span className="leading-tight">
          <span className="block text-[11px] text-ink/60">Get it on</span>
          <span className="block text-base font-semibold text-navy-900">Google Play</span>
        </span>
      </a>

      <a href={APP_STORE_URL} aria-label="Download on the App Store" className={btn}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#14233a" aria-hidden="true">
          <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
        </svg>
        <span className="leading-tight">
          <span className="block text-[11px] text-ink/60">Download on the</span>
          <span className="block text-base font-semibold text-navy-900">App Store</span>
        </span>
      </a>
    </div>
  );
}