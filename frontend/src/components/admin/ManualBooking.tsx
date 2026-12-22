"use client";
import { useState } from "react";
import {
  api,
  type AdminBooking,
  type ApiError,
  type ClubSettings,
  type Court,
} from "@/lib/api";
import { addDays, clubToday, durationLabel, timeLabel, toMinutes } from "@/lib/format";
import { Field } from "@/components/forms/Field";
import { isOpen, useAvailability } from "@/components/booking/useAvailability";
import { adminError, useAdminData } from "./useAdminData";

/** For bookings by phone and walk-ins. They skip the "to confirm" step. */
export function ManualBooking({ onSaved }: { onSaved: (code: string) => void }) {
  const [today] = useState(clubToday);
  const [date, setDate] = useState(today);
  const [sessions, setSessions] = useState(1);
  const [chosenCourt, setChosenCourt] = useState<number | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [isSending, setIsSending] = useState(false);
  const { data: courts } = useAdminData<Court[]>("/courts");
  const { data: settings } = useAdminData<ClubSettings>("/settings");
  const { day, error: loadError, reload } = useAvailability(date);

  const courtId = chosenCourt ?? courts?.[0]?.id;
  const slots = day?.courts.find((court) => court.court_id === courtId)?.slots ?? [];
  const open = slots.filter((_, index) => isOpen(slots, index, sessions));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setIsSending(true);
    setError(null);
    try {
      const booking = await api<AdminBooking>("/bookings/manual", "POST", {
        ...form,
        court_id: courtId,
        date,
        sessions,
      });
      onSaved(booking.code);
    } catch (failure) {
      setError(adminError(failure));
      setIsSending(false);
      reload();
    }
  }

  return (
    <form className="admin-panel admin-form" onSubmit={submit}>
      <label className="field">
        Court
        <select value={courtId} onChange={(event) => setChosenCourt(Number(event.target.value))}>
          {courts?.map((court) => (
            <option key={court.id} value={court.id}>
              {court.name}
            </option>
          ))}
        </select>
      </label>
      <Field
        label="Date"
        type="date"
        min={today}
        max={settings && addDays(today, settings.max_days_ahead)}
        value={date}
        onChange={(event) => event.target.value && setDate(event.target.value)}
      />
      <label className="field">
        Length
        <select value={sessions} onChange={(event) => setSessions(Number(event.target.value))}>
          {[1, 2, 3].map((count) => (
            <option key={count} value={count}>
              {durationLabel((settings?.slot_minutes ?? 60) * count)}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Start time
        <select name="start_time" required disabled={open.length === 0}>
          {open.length === 0 && <option value="">No open times</option>}
          {open.map((slot) => (
            <option key={slot.start} value={slot.start}>
              {timeLabel(toMinutes(slot.start))}
            </option>
          ))}
        </select>
      </label>
      <Field
        label="Customer name"
        name="customer_name"
        required
        minLength={2}
        maxLength={80}
        error={error?.detail.customer_name}
      />
      <Field
        label="Mobile number"
        name="customer_phone"
        type="tel"
        required
        maxLength={24}
        error={error?.detail.customer_phone}
      />
      <Field label="Note (optional)" name="note" maxLength={300} />
      <button className="btn green" disabled={isSending || open.length === 0}>
        Add booking
      </button>
      {(error || loadError) && (
        <p role="alert" className="form-error">
          {error?.message ?? loadError}
        </p>
      )}
    </form>
  );
}
