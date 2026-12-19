import { useEffect, useId, useState } from "react";
import { ApiError, tokenStore } from "@/lib/api";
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
        {error ? <p role="alert" className="mt-2 text-sm text-red-700">{error}</p> : (
          <p className="mt-2 text-xs text-ink/70">Choose a portrait of one person (JPG, PNG or WebP up to 5 MB). Saving removes the background before publishing the photo.</p>
        )}
      </div>
    </div>
  );
}

export async function prepareDoctor(values: Record<string, string>, form: FormData) {
  const photo = form.get("photo");
  if (!(photo instanceof File) || !photo.size) return values;
  const token = tokenStore.get();
  if (!token) throw new ApiError(401, "Please sign in again.");
  const response = await fetch("/api/doctor-photos", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: photo,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.path) {
    throw new ApiError(response.status, result?.message || "Photo upload failed. Please try again.");
  }
  return { ...values, imageUrl: new URL(result.path, window.location.origin).href };
}
