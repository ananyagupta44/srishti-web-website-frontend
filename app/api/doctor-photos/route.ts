import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type OutputInfo } from "sharp";
import { removeBackground } from "./removeBackground";
import { BASE } from "@/lib/api";

const directory = process.env.DOCTOR_PHOTO_DIR || path.join(process.cwd(), "uploads", "doctor-photos");
const maxBytes = 5 * 1024 * 1024;

function error(status: number, message: string) {
  return Response.json({ message }, { status });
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

  const size = Number(request.headers.get("content-length"));
  if (!size || size > maxBytes) return error(413, "Choose a photo up to 5 MB.");

  let image: { data: Buffer; info: OutputInfo };
  try {
    const input = sharp(Buffer.from(await request.arrayBuffer()), { limitInputPixels: 36_000_000 });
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
    photo = await removeBackground(image.data, image.info.width, image.info.height);
  } catch (cause) {
    console.error("Doctor photo processing failed", cause);
    return error(503, "Background removal is unavailable. Please try again later.");
  }
  if (!photo) {
    return error(422, "Could not separate the doctor from the background. Choose a clear portrait of one person.");
  }

  const file = createHash("sha256").update(photo).digest("hex") + ".webp";
  try {
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, file), photo);
  } catch {
    return error(503, "Photo storage is unavailable. Please contact the site administrator.");
  }
  return Response.json({ path: `/api/doctor-photos?file=${file}` }, { status: 201 });
}

export async function GET(request: Request) {
  const file = new URL(request.url).searchParams.get("file");
  if (!file || !/^[0-9a-f]{64}\.webp$/.test(file)) return new Response(null, { status: 404 });
  try {
    const photo = await readFile(path.join(directory, file));
    return new Response(new Uint8Array(photo), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
