import path from "node:path";
import { readFile } from "node:fs/promises";
import { env, InferenceSession, Tensor } from "onnxruntime-web";
import sharp from "sharp";

// Load MODNet once per server process, only when a portrait is uploaded.
let session: Promise<InferenceSession> | undefined;

function portraitModel() {
  env.wasm.numThreads = 1;
  session ??= readFile(path.join(process.cwd(), "models", "modnet.onnx"))
    .then(bytes => InferenceSession.create(new Uint8Array(bytes), { executionProviders: ["wasm"] }))
    .catch(error => {
      session = undefined;
      throw error;
    });
  return session;
}

export async function removeBackground(pixels: Buffer, width: number, height: number) {
  const raw = { width, height, channels: 4 as const };
  // MODNet expects RGB planes in [-1, 1] with dimensions divisible by 32.
  const scale = Math.min(512 / Math.min(width, height), 768 / Math.max(width, height));
  const dimension = (n: number) => Math.max(32, Math.round(n * scale / 32) * 32);
  const w = dimension(width);
  const h = dimension(height);
  const rgb = await sharp(pixels, { raw })
    .flatten({ background: "white" })
    .resize(w, h, { fit: "fill", kernel: "linear" })
    .raw().toBuffer();
  const size = w * h;
  const planes = new Float32Array(3 * size);
  for (let i = 0; i < size; i++) {
    planes[i] = rgb[3 * i] / 127.5 - 1;
    planes[i + size] = rgb[3 * i + 1] / 127.5 - 1;
    planes[i + 2 * size] = rgb[3 * i + 2] / 127.5 - 1;
  }

  const model = await portraitModel();
  const { output } = await model.run({ input: new Tensor("float32", planes, [1, 3, h, w]) });
  const matte = output.data as Float32Array;
  const mask = Buffer.alloc(size);
  for (let i = 0; i < size; i++) {
    mask[i] = Math.round(255 * Math.min(1, Math.max(0, matte[i])));
  }
  const alpha = await sharp(mask, { raw: { width: w, height: h, channels: 1 } })
    .resize(width, height, { fit: "fill" })
    .greyscale().raw().toBuffer();

  // Keep soft hair edges and never make an already-transparent pixel opaque.
  let foreground = 0;
  let background = 0;
  for (let i = 0; i < alpha.length; i++) {
    const offset = 4 * i + 3;
    const opacity = Math.min(pixels[offset], alpha[i]);
    pixels[offset] = opacity < 5 ? 0 : opacity;
    if (opacity > 200) foreground++;
    if (opacity < 5) background++;
  }
  if (Math.min(foreground, background) < width * height * 0.01) return null;

  return sharp(pixels, { raw }).webp({ quality: 86, alphaQuality: 100 }).toBuffer();
}
