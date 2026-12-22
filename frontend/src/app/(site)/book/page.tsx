import type { Metadata } from "next";
import { site } from "@/config/site";
import { Suspense } from "react";
import { BookingForm } from "@/components/booking/BookingForm";
import { PageIntro } from "@/components/site/PageIntro";

export const metadata: Metadata = {
  title: "Book a court",
  description:
    "Choose your court, date and time and request a session in Mahalaxmisthan, Lalitpur.",
};
export default function Book() {
  return (
    <>
      <PageIntro {...site.booking} />
      <div className="wrap section-pad">
        <Suspense fallback={<p>Loading court choices…</p>}>
          <BookingForm />
        </Suspense>
      </div>
    </>
  );
}
