"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, toApiError, type ApiError, type Booking } from "@/lib/api";
import { Field } from "@/components/forms/Field";
import { BookingCard } from "./BookingCard";

export function BookingLookup() {
  const codeInLink = useSearchParams().get("code") ?? "";
  // Keep what was searched, so Cancel acts on the booking shown even if the inputs change.
  const [found, setFound] = useState<{
    booking: Booking;
    query: { code: string; phone: string };
  } | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [isAsking, setIsAsking] = useState(false);

  async function send(
    path: "/bookings/lookup" | "/bookings/cancel",
    query: { code: string; phone: string },
  ) {
    setIsBusy(true);
    setError(null);
    setIsAsking(false);
    try {
      setFound({ booking: await api<Booking>(path, "POST", query), query });
    } catch (failure) {
      setError(toApiError(failure));
      if (path === "/bookings/lookup") setFound(null);
    }
    setIsBusy(false);
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    send("/bookings/lookup", {
      code: String(form.get("code")),
      phone: String(form.get("phone")),
    });
  }

  const canCancel =
    found &&
    found.booking.status !== "cancelled" &&
    new Date(found.booking.start_at) > new Date();
  return (
    <div className="lookup-grid">
      <form className="contact-form" onSubmit={submit}>
        <Field
          label="Booking code"
          name="code"
          placeholder="VP-XXXXXX"
          defaultValue={codeInLink}
          autoComplete="off"
          required
          maxLength={20}
        />
        <Field
          label="Mobile number"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="98XXXXXXXX"
          required
          maxLength={24}
          error={error?.detail.phone}
        />
        <button className="btn green" disabled={isBusy}>
          Check booking
        </button>
        {error && (
          <p role="alert" className="form-error">
            {error.message}
          </p>
        )}
      </form>
      <div aria-live="polite">
        {found && (
          <BookingCard booking={found.booking}>
            {canCancel && !isAsking && (
              <button className="text-link" onClick={() => setIsAsking(true)}>
                Cancel this booking
              </button>
            )}
            {canCancel && isAsking && (
              <div className="confirm-row">
                <p>Cancel this booking? The slot opens up for others.</p>
                <button
                  className="btn danger"
                  disabled={isBusy}
                  onClick={() => send("/bookings/cancel", found.query)}
                >
                  Yes, cancel it
                </button>
                <button className="text-link" onClick={() => setIsAsking(false)}>
                  Keep it
                </button>
              </div>
            )}
            {found.booking.status === "cancelled" && (
              <Link className="btn green" href="/book">
                Book another time
              </Link>
            )}
          </BookingCard>
        )}
      </div>
    </div>
  );
}
