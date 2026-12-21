import { useEffect, useId, useState } from "react";
import { api, ApiError, tokenStore } from "@/lib/api";
import DoctorAvatar from "@/components/DoctorAvatar";

export default function DoctorPhoto({ image, name }: { image?: string; name?: string }) {
  const id = useId();
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  return (
    <div className="flex items-center gap-4 rounded-2xl bg-lilac-50 p-4 sm:col-span-2">
      <DoctorAvatar name={name || "Doctor"} image={preview || image} size={72} />
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block text-sm font-semibold text-navy-900">Upload photo (optional)</label>
        <input
          id={id}
          type="file"
          name="photo"
          accept="image/jpeg,image/png,image/webp"
          className="mt-2 w-full text-sm file:mr-3 file:cursor-pointer file:rounded-full file:bg-navy-700 file:px-4 file:py-2 file:text-white"
          onChange={event => {
            const input = event.currentTarget;
            const file = input.files?.[0];
            const invalid = file && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024 || !file.size);
            setError(invalid ? "Choose a JPG, PNG or WebP photo up to 5 MB." : "");
            if (invalid) input.value = "";
            setPreview(file && !invalid ? URL.createObjectURL(file) : "");
          }}
        />
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" name="removeBackground" defaultChecked /> Remove background automatically
        </label>
        {error ? <p role="alert" className="mt-2 text-sm text-red-700">{error}</p> : (
          <p className="mt-2 text-xs text-ink/70">Choose a portrait of one person (JPG, PNG or WebP up to 5 MB).</p>
        )}
      </div>
    </div>
  );
}

// Keep larger phone portraits below the host's request limit.
async function uploadBody(photo: File) {
  if (photo.size < 950_000 || !window.createImageBitmap) return photo;
  const image = await createImageBitmap(photo).catch(() => null);
  if (!image) throw new ApiError(400, "Choose a readable JPG, PNG or WebP portrait.");
  try {
    const scale = Math.min(1, 1024 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return photo;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>(resolve => {
      canvas.toBlob(blob => resolve(blob ?? photo), "image/webp", 0.9);
    });
  } finally {
    image.close();
  }
}

export async function prepareDoctor(values: Record<string, string>, form: FormData) {
  const photo = form.get("photo");
  if (!(photo instanceof File) || !photo.size) return values;
  if (photo.size > 5 * 1024 * 1024) throw new ApiError(413, "Choose a photo up to 5 MB.");
  if (!form.has("removeBackground")) return values;
  const token = tokenStore.get();
  if (!token) throw new ApiError(401, "Please sign in again.");
  const response = await fetch("/api/doctor-photos", {
    method: "POST", headers: { Authorization: "Bearer " + token }, body: await uploadBody(photo),
  });
  if (!response.ok || !response.headers.get("content-type")?.startsWith("image/webp")) {
    const result = await response.json().catch(() => null);
    throw new ApiError(response.status, (result?.message || "Could not process the portrait.") + " You can uncheck background removal to upload the original.");
  }
  const cutout = await response.blob();
  if (!cutout.size || cutout.size > 5 * 1024 * 1024) throw new ApiError(400, "Choose a smaller portrait and retry.");
  form.set("photo", cutout, "portrait.webp");
  return values;
}

export async function saveDoctorPhoto(saved: unknown, existingId: number | undefined, form: FormData) {
  const photo = form.get("photo");
  if (!(photo instanceof File) || !photo.size) return;
  const doctor = saved as { id?: number; doctorId?: number } | null;
  const id = existingId ?? doctor?.id ?? doctor?.doctorId;
  if (!id) throw new Error("Doctor saved without a photo. Edit the profile to upload it again.");
  const data = new FormData();
  data.set("file", photo);
  try {
    await api("/doctors/" + id + "/photo", { method: "POST", body: data });
  } catch (e) {
    const detail = e instanceof ApiError ? e.message : "Could not reach the photo service.";
    throw new Error("Doctor saved, but the photo upload failed. " + detail + " Edit the profile to retry.");
  }
}
