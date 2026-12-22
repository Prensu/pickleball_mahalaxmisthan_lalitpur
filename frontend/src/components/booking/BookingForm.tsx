"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { locationLabel, site } from "@/config/site";
import {
  api,
  toApiError,
  type ApiError,
  type Booking,
  type ClubSettings,
  type Court,
} from "@/lib/api";
import {
  addDays,
  clubToday,
  dateLabel,
  durationLabel,
  firstBookableDay,
  formatNpr,
  sessionLabel,
  timeLabel,
  toMinutes,
  whatsappUrl,
} from "@/lib/format";
import { BotTrap, Field } from "@/components/forms/Field";
import { Icon } from "@/components/ui/Icon";
import { BookingCard } from "./BookingCard";
import { isOpen, useAvailability } from "./useAvailability";

type Props = { courts: Court[]; settings: ClubSettings };

export function BookingForm({ courts, settings }: Props) {
  const slug = useSearchParams().get("court");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [courtId, setCourtId] = useState(
    () => (courts.find((court) => court.slug === slug) ?? courts[0])?.id,
  );
  const [today] = useState(clubToday);
  const [date, setDate] = useState(() => firstBookableDay(settings));
  const [sessions, setSessions] = useState(1);
  const [start, setStart] = useState("");
  const [error, setError] = useState<ApiError | null>(null);
  const [isSending, setIsSending] = useState(false);
  const { day, error: loadError, reload } = useAvailability(date);

  const court = courts.find((item) => item.id === courtId);
  if (!court) return <p>No courts are open for booking right now.</p>;
  if (booking) {
    return <BookingDone booking={booking} onAgain={() => setBooking(null)} />;
  }

  const slots = day?.courts.find((item) => item.court_id === court.id)?.slots ?? [];
  const minutes = (day?.slot_minutes ?? settings.slot_minutes) * sessions;
  const price = Math.round(
    ((day?.price_per_hour ?? settings.price_per_hour) * minutes) / 60,
  );
  // A picked time only counts while it is still open for this court, day and length.
  const startIndex = slots.findIndex((slot) => slot.start === start);
  const picked = startIndex >= 0 && isOpen(slots, startIndex, sessions) ? start : "";
  const lastDay = addDays(today, settings.max_days_ahead);
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i)).filter(
    (item) => item <= lastDay,
  );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!picked) return;
    const form = new FormData(event.currentTarget);
    setIsSending(true);
    setError(null);
    try {
      setBooking(
        await api<Booking>("/bookings", "POST", {
          court_id: court!.id,
          date,
          start_time: picked,
          sessions,
          ...Object.fromEntries(form),
        }),
      );
      setStart("");
    } catch (failure) {
      setError(toApiError(failure));
      reload(); // someone may have taken the slot
    }
    setIsSending(false);
  }

  return (
    <form className="booking-grid" onSubmit={submit}>
      <div className="booking-fields">
        <fieldset>
          <legend>Choose your court</legend>
          <div className="court-choices">
            {courts.map((item, index) => (
              <label className="court-choice" key={item.id}>
                <input
                  type="radio"
                  checked={item.id === court.id}
                  onChange={() => setCourtId(item.id)}
                />
                <span>
                  <small>Court {String(index + 1).padStart(2, "0")}</small>
                  <strong>{item.name}</strong>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Choose a time</legend>
          <div className="day-choices" role="group" aria-label="Date">
            {week.map((item, index) => {
              const [weekday, dayOfMonth] = dateLabel(item).split(" ");
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={item === date}
                  aria-label={dateLabel(item)}
                  onClick={() => setDate(item)}
                >
                  <small>{index === 0 ? "Today" : weekday.replace(",", "")}</small>
                  <strong>{dayOfMonth}</strong>
                </button>
              );
            })}
          </div>
          <div className="contact-fields">
            <Field
              label="Or pick a date"
              type="date"
              min={today}
              max={lastDay}
              value={date}
              onChange={(event) => event.target.value && setDate(event.target.value)}
            />
            <div className="field">
              <span id="length-label">Length</span>
              <div className="length-choices" role="group" aria-labelledby="length-label">
                {[1, 2, 3].map((count) => (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={count === sessions}
                    onClick={() => setSessions(count)}
                  >
                    {durationLabel((minutes / sessions) * count)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="field-title">
            Start time <small>Kathmandu time</small>
          </div>
          {loadError ? (
            <div role="alert" className="load-error">
              <p>{loadError}</p>
              <button type="button" className="text-link" onClick={reload}>
                Try again
              </button>
            </div>
          ) : !day ? (
            <p className="hint" role="status">
              Loading open times…
            </p>
          ) : (
            <>
              <div className="slots" role="radiogroup" aria-label="Start time">
                {slots.map((slot, index) => (
                  <label className="slot" key={slot.start}>
                    <input
                      type="radio"
                      disabled={!isOpen(slots, index, sessions)}
                      checked={slot.start === picked}
                      onChange={() => setStart(slot.start)}
                    />
                    <span>{timeLabel(toMinutes(slot.start))}</span>
                  </label>
                ))}
              </div>
              {!slots.some((_, index) => isOpen(slots, index, sessions)) && (
                <p className="hint">
                  No open times left. Try another court, day or a shorter session.
                </p>
              )}
            </>
          )}
        </fieldset>

        <fieldset>
          <legend>Your details</legend>
          <div className="contact-fields">
            <Field
              label="Name"
              name="customer_name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
              error={error?.detail.customer_name}
            />
            <Field
              label="Mobile number"
              name="customer_phone"
              type="tel"
              autoComplete="tel"
              placeholder="98XXXXXXXX"
              required
              maxLength={24}
              error={error?.detail.customer_phone}
            />
          </div>
          <Field label="Note for the club (optional)" name="note" maxLength={300} />
          <BotTrap />
        </fieldset>
      </div>

      <aside className="summary">
        <p className="kicker">
          <span />
          Your booking
        </p>
        <h2>Your session.</h2>
        <p className="summary-location">
          <Icon name="pin" size={16} />
          {locationLabel}
        </p>
        <dl>
          <div>
            <dt>Court</dt>
            <dd>{court.name}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{dateLabel(date)}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>
              {picked
                ? `${timeLabel(toMinutes(picked))} – ${timeLabel(toMinutes(picked) + minutes)}`
                : "Choose a time"}
            </dd>
          </div>
          <div>
            <dt>Length</dt>
            <dd>{durationLabel(minutes)}</dd>
          </div>
          <div className="summary-total">
            <dt>Total</dt>
            <dd>{formatNpr(price)}</dd>
          </div>
        </dl>
        <p className="summary-note">Pay at the club. No payment is taken here.</p>
        <button className="btn green" disabled={!picked || isSending}>
          {isSending ? "Sending…" : picked ? "Book this court" : "Choose a time first"}
        </button>
        {error && (
          <p role="alert" className="form-error">
            {error.message}
          </p>
        )}
      </aside>
    </form>
  );
}

function BookingDone({
  booking,
  onAgain,
}: {
  booking: Booking;
  onAgain: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Move focus to the result, so it is on screen and read out by screen readers.
  useEffect(() => heading.current?.focus(), []);
  const session = sessionLabel(booking.start_at, booking.end_at);
  const message = `Hello! I booked ${booking.court_name} on ${session.date}, ${session.time}. My code is ${booking.code}.`;

  return (
    <div className="lookup-grid">
      <div className="done-text">
        <h2 ref={heading} tabIndex={-1}>
          Your slot is held.
        </h2>
        <p>
          The club will confirm it soon. Save your code: you need it to check or
          cancel this booking.
        </p>
        <Link className="btn green" href={`/book/status?code=${booking.code}`}>
          Check this booking
        </Link>
        {site.whatsapp && (
          <a
            className="text-link"
            href={whatsappUrl(message)}
            target="_blank"
            rel="noreferrer"
          >
            Message the club on WhatsApp
          </a>
        )}
        <button className="text-link" onClick={onAgain}>
          Book another court
        </button>
      </div>
      <BookingCard booking={booking} />
    </div>
  );
}
