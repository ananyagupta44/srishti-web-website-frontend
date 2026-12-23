export const ANDROID_PACKAGE = "com.srishti.hospital";
export const IOS_BUNDLE_ID = "com.srishti.hospital";
export const APP_LINK_HOSTS = ["srishtihospital.in", "www.srishtihospital.in"] as const;
export const CUSTOM_SCHEME = "srishti-hospital";

/** Web fallbacks when a universal link is opened in the browser instead of the app. */
export function webFallbackForAppPath(path: string): string {
  const clean = path.replace(/^\/+/, "");
  if (clean === "notifications" || clean.startsWith("notifications/")) {
    return "/dashboard";
  }
  if (clean === "appointments" || clean.startsWith("appointments/")) {
    return "/dashboard/appointments";
  }
  if (clean === "documents" || clean.startsWith("documents/")) {
    return "/dashboard/documents";
  }
  if (clean === "orders" || clean.startsWith("orders/")) {
    return "/dashboard";
  }
  return "/login";
}