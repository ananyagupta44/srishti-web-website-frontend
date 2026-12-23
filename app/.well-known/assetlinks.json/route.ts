import { ANDROID_PACKAGE } from "@/lib/appLinking";

/**
 * Digital Asset Links for Android App Links.
 * Set ANDROID_CERT_SHA256_FINGERPRINTS (comma-separated SHA-256 cert fingerprints).
 *
 * @see https://docs.expo.dev/linking/android-app-links/
 */
function readFingerprints(): string[] {
  const raw = process.env.ANDROID_CERT_SHA256_FINGERPRINTS ?? "";
  return raw
    .split(/[,\n]/)
    .map((value) => value.trim())
    .filter(Boolean);
}

export async function GET() {
  const fingerprints = readFingerprints();
  if (fingerprints.length === 0) {
    console.warn(
      "[assetlinks] ANDROID_CERT_SHA256_FINGERPRINTS is empty; Android App Links will not verify.",
    );
  }

  const body = [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: ANDROID_PACKAGE,
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ];

  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=3600",
    },
  });
}