import type { Metadata } from "next";
import { site } from "@/config/site";
import { Suspense } from "react";
import { BookingForm } from "@/components/booking/BookingForm";
import { getCourts, getSettings } from "@/lib/club";
import { PageIntro } from "@/components/site/PageIntro";

export const metadata: Metadata = {
  title: "Book a court",
  description:
    "Choose your court, date and time and book a session in Mahalaxmisthan, Lalitpur.",
};
export default async function Book() {
  const [settings, courts] = await Promise.all([getSettings(), getCourts()]);
  return (
    <>
      <PageIntro {...site.booking} />
      <div className="wrap section-pad">
        <Suspense fallback={<p>Loading court choices…</p>}>
          <BookingForm courts={courts} settings={settings} />
        </Suspense>
      </div>
    </>
  );
}
