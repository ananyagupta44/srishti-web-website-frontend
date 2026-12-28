// Use the hospital homepage until each store listing is available.
const apple = process.env.NEXT_PUBLIC_APP_STORE_URL?.trim();
const google = process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim();
export const APP_STORE_URL = apple?.startsWith("https://apps.apple.com/") ? apple : "/";
export const PLAY_STORE_URL = google?.startsWith("https://play.google.com/") ? google : "/";
