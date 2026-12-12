import type { ReactNode } from "react";
import AppBanner from "@/components/AppBanner";

// Shows the "get the app" strip above every page under /appointments (new bookings of any kind).
// If you already have app/appointments/layout.tsx, add the <AppBanner /> block to it instead of replacing it.
export default function AppointmentsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-6">
        <AppBanner variant="appointment" />
      </div>
      {children}
    </>
  );
}
