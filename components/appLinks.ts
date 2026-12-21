// One place for the store links. Set NEXT_PUBLIC_* env vars with the real store listings.
export const APP_STORE_URL = process.env.NEXT_PUBLIC_APP_STORE_URL || "#";
export const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL || "#";
export const hasStoreLinks = APP_STORE_URL.startsWith("https://apps.apple.com/") && PLAY_STORE_URL.startsWith("https://play.google.com/");
