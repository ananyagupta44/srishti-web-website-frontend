import { Smartphone } from "@/components/icons";
import { AppleLogo, PlayLogo } from "@/components/StoreLogos";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/components/appLinks";

const COPY = {
  form: "Fill in your details faster with the Srishti app",
  appointment: "Book and manage your appointments faster with the Srishti app",
  done: "Track this and see your reports in the Srishti app",
  booking: "Want to book home nursing? Booking is in the Srishti app. This form only sends a request.",
  bookDone: "Book your nursing visit in the Srishti app",
} as const;

// A slim "get the app" strip. Put it at the top of any form or booking screen.
//   <AppBanner />                       enquiry forms
//   <AppBanner variant="appointment" /> appointment booking
//   <AppBanner variant="done" />        confirmation screens
//   <AppBanner variant="booking" />     home nursing request form
export default function AppBanner({ variant = "form", className = "" }: { variant?: keyof typeof COPY; className?: string }) {
  const btn = "flex items-center gap-2 rounded-lg bg-black px-3 py-1.5 text-white ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:shadow-lg";
  return (
    <div className={`flex flex-col gap-3 rounded-2xl bg-gradient-to-r from-lilac-50 to-lilac-200/70 p-4 ring-1 ring-lilac-200 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy-700 text-white"><Smartphone size={22} aria-hidden="true" /></span>
        <p className="font-semibold leading-snug text-navy-700">{COPY[variant]}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Download on the App Store" className={btn}>
          <AppleLogo className="h-6 w-6 shrink-0" />
          <span className="leading-tight"><span className="block text-[10px] text-white/80">Download on the</span><span className="block text-sm font-semibold">App Store</span></span>
        </a>
        <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Get it on Google Play" className={btn}>
          <PlayLogo className="h-6 w-6 shrink-0" />
          <span className="leading-tight"><span className="block text-[10px] uppercase text-white/80">Get it on</span><span className="block text-sm font-semibold">Google Play</span></span>
        </a>
      </div>
    </div>
  );
}
