// Legacy localhost URLs must use the current host’s read-only photo route.
export function doctorPhotoUrl(image?: string | null) {
  if (!image) return undefined;
  const local = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\/api\/doctor-photos\?file=([\da-f]{64}\.webp)$/i.exec(image);
  if (!local) return image;
  return `/api/doctor-photos?file=${local[1]}`;
}
