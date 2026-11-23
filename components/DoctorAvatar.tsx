export default function DoctorAvatar({ name, image, size = 72 }: { name: string; image?: string; size?: number }) {
  const initials = name.replace(/^dr\.?\s+/i, "").split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  return image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={image} alt={name} width={size} height={size} style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover ring-2 ring-lilac-200" />
  ) : (
    <span aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.34 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-lilac-200 font-display font-bold text-navy-700 ring-2 ring-lilac-200">
      {initials}
    </span>
  );
}