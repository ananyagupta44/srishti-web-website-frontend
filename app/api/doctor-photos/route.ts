import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import type { OutputInfo } from "sharp";
import { BASE } from "@/lib/api";

const legacyDirectory = path.join(process.cwd(), "uploads", "doctor-photos");
const directory = process.env.DOCTOR_PHOTO_DIR || (process.env.NODE_ENV === "production"
  ? path.join(homedir(), ".srishti", "doctor-photos")
  : legacyDirectory);
const maxBytes = 5 * 1024 * 1024;

function error(status: number, message: string) {
  return Response.json({ message }, { status });
}

// Some proxies stream requests without a Content-Length header.
async function readPhoto(request: Request) {
  if (!request.body || Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return size ? Buffer.concat(chunks) : null;
}

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return error(401, "Please sign in again.");

  const profile = await fetch(`${BASE}/users/me`, {
    headers: { authorization }, cache: "no-store", redirect: "error",
  }).catch(() => null);
  if (!profile || profile.status >= 500) return error(503, "Could not verify your account. Please try again.");
  if (!profile.ok) return error(401, "Please sign in again.");
  const user = await profile.json();
  if (user.active === false || !["ADMIN", "RECEPTION"].includes(user.role)) {
    return error(403, "Only staff managing doctors can upload photos.");
  }

  const bytes = await readPhoto(request);
  if (!bytes) return error(413, "Choose a photo up to 5 MB.");

  // Keep native image libraries and the model out of the public read path.
  const sharp = await import("sharp").then(mod => mod.default).catch(cause => {
    console.error("Could not load the photo decoder", cause);
    return null;
  });
  if (!sharp) return error(503, "The photo decoder is unavailable on this server.");

  let image: { data: Buffer; info: OutputInfo };
  try {
    const input = sharp(bytes, { limitInputPixels: 36_000_000 });
    const { format, pages } = await input.metadata();
    if (!["jpeg", "png", "webp"].includes(format) || (pages ?? 1) > 1) {
      return error(415, "Choose a still JPG, PNG or WebP photo.");
    }
    image = await input.autoOrient().resize(1024, 1024, { fit: "inside", withoutEnlargement: true })
      .toColourspace("srgb").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  } catch {
    return error(400, "Cannot read this photo. Choose a valid image up to 36 megapixels.");
  }

  let photo: Buffer | null;
  try {
    const { removeBackground } = await import("./removeBackground");
    photo = await removeBackground(image.data, image.info.width, image.info.height);
  } catch (cause) {
    console.error("Doctor photo processing failed", cause);
    return error(503, "Background removal is unavailable. Please try again later.");
  }
  if (!photo) {
    return error(422, "Could not separate the doctor from the background. Choose a clear portrait of one person.");
  }

  // Processing only. The browser sends the result to the backend with the saved doctor ID.
  return new Response(new Uint8Array(photo), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "no-store" },
  });
}

export async function GET(request: Request) {
  const file = new URL(request.url).searchParams.get("file");
  if (!file || !/^[0-9a-f]{64}\.webp$/.test(file)) return new Response(null, { status: 404 });

  for (const root of new Set([directory, legacyDirectory])) {
    try {
      const photo = await readFile(path.join(root, file));
      return new Response(new Uint8Array(photo), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch (cause) {
      if ((cause as NodeJS.ErrnoException).code !== "ENOENT") {
        console.error("Cannot read doctor photo", cause);
        return error(503, "Photo storage is unavailable.");
      }
    }
  }
  return new Response(null, { status: 404 });
}
