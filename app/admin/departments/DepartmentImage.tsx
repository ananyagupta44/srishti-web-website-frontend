import { useEffect, useId, useRef, useState } from "react";
import { ApiError } from "@/lib/api";

const types = ["image/jpeg", "image/png", "image/webp"];

function validate(file: File) {
  if (!types.includes(file.type)) return "Choose a JPG, PNG or WebP image.";
  if (!file.size) return "The selected image is empty.";
  if (file.size > 5 * 1024 * 1024) return "Choose an image up to 5 MB.";
  return "";
}

export function departmentBody(values: Record<string, string>, form: FormData) {
  const name = values.name.trim();
  if (name.length > 60) throw new ApiError(400, "Use up to 60 characters for the department name.");
  const description = values.description.trim();
  const file = form.get("file");
  if (!(file instanceof File) || (!file.name && !file.size)) {
    // The existing JSON PUT replaces imageUrl, so preserve it on text-only edits.
    return { name, description: description || undefined, imageUrl: values.imageUrl || undefined };
  }
  const message = validate(file);
  if (message) throw new ApiError(400, message);

  const data = new FormData();
  data.set("name", name);
  data.set("description", description);
  data.set("file", file);
  return data;
}

export default function DepartmentImage({ current }: { current?: string }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-lilac-50 p-4 sm:col-span-2">
      {(preview || current) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview || current} alt="Department preview" className="h-20 w-24 rounded-xl bg-white object-contain" />
      )}
      <div className="min-w-0 flex-1 basis-48">
        <label htmlFor={id} className="block text-sm font-semibold text-navy-900">Upload image (optional)</label>
        <input
          id={id}
          ref={input}
          type="file"
          name="file"
          accept={types.join(",")}
          aria-describedby={`${id}-hint`}
          aria-invalid={!!error}
          className="mt-2 w-full text-sm file:mr-3 file:cursor-pointer file:rounded-full file:bg-navy-700 file:px-4 file:py-2 file:text-white"
          onChange={event => {
            const file = event.currentTarget.files?.[0];
            const message = file ? validate(file) : "";
            setError(message);
            setPreview(file && !message ? URL.createObjectURL(file) : "");
          }}
        />
        <p id={`${id}-hint`} className="mt-2 text-xs text-ink/70">JPG, PNG or WebP up to 5 MB. The background stays intact.</p>
        {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
        {(preview || error) && (
          <button
            type="button"
            className="mt-2 text-sm font-semibold text-navy-700 underline"
            onClick={() => {
              if (input.current) input.current.value = "";
              setPreview("");
              setError("");
            }}
          >
            {current ? "Keep current image" : "Clear selection"}
          </button>
        )}
      </div>
    </div>
  );
}
