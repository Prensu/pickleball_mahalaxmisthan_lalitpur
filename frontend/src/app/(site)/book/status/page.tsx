import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingLookup } from "@/components/booking/BookingLookup";
import { PageIntro } from "@/components/site/PageIntro";

export const metadata: Metadata = {
  title: "Check a booking",
  description: "See if your court is confirmed, or cancel your booking.",
};
export default function Status() {
  return (
    <>
      <PageIntro
        label="Check a booking"
        title="Your booking."
        intro="Enter your booking code and mobile number to see if the club has confirmed it, or to cancel."
      />
      <div className="wrap section-pad">
        <Suspense>
          <BookingLookup />
        </Suspense>
      </div>
    </>
  );
}
