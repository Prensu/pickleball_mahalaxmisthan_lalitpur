"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { locationLabel, site } from "@/config/site";
import {
  clubClock,
  dateLabel,
  sessionPrice,
  timeLabel,
  whatsappUrl,
} from "@/lib/format";
import { Icon } from "@/components/ui/Icon";

const slots = Array.from(
  {
    length:
      ((site.hours.close - site.hours.open) * 60) / site.hours.slotMinutes,
  },
  (_, i) => site.hours.open * 60 + i * site.hours.slotMinutes,
);
type RequestDraft = {
  courtId: string;
  date: string;
  slot: string;
  name: string;
  phone: string;
};

export function BookingForm() {
  const search = useSearchParams();
  const preset =
    site.courts.find((court) => court.id === search.get("court")) ??
    site.courts[0];
  return <RequestForm key={preset.id} initialCourt={preset.id} />;
}

function RequestForm({ initialCourt }: { initialCourt: string }) {
  const [clock, setClock] = useState(() => clubClock());
  const [draft, setDraft] = useState<RequestDraft>(() => ({
    courtId: initialCourt,
    date: clock.day,
    slot: "",
    name: "",
    phone: "",
  }));
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const preview = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const id = window.setInterval(() => setClock(clubClock()), 30000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (message) preview.current?.focus();
  }, [message]);

  const court =
    site.courts.find((item) => item.id === draft.courtId) ?? site.courts[0];
  const isFuture = (minute: number) =>
    draft.date > clock.day ||
    (draft.date === clock.day && minute > clock.minute);
  const hasSlot = draft.slot !== "" && isFuture(Number(draft.slot));
  const period = hasSlot
    ? `${timeLabel(Number(draft.slot))} – ${timeLabel(Number(draft.slot) + site.hours.slotMinutes)}`
    : "Choose a time";
  function change(field: keyof RequestDraft, value: string) {
    setDraft((old) => ({
      ...old,
      [field]: value,
      ...(field === "date" ? { slot: "" } : {}),
    }));
    setMessage("");
    setNotice("");
  }
  function prepare(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const now = clubClock();
    setClock(now);
    if (
      !draft.date ||
      draft.slot === "" ||
      draft.date < now.day ||
      (draft.date === now.day && Number(draft.slot) <= now.minute)
    ) {
      setNotice("Choose a future date and start time.");
      return;
    }
    const phone = draft.phone.replace(/[\s()-]/g, "");
    if (!/^(?:\+?977)?9[678]\d{8}$/.test(phone)) {
      setNotice(
        "Enter a Nepal mobile number, such as 98XXXXXXXX, with or without +977.",
      );
      return;
    }
    if (draft.name.trim().length < 2) {
      setNotice("Enter your name so the club can identify your request.");
      return;
    }
    setNotice("");
    setMessage(
      [
        `Court request for ${site.name}`,
        court.name,
        dateLabel(draft.date),
        `${period} (Kathmandu time)`,
        `Session total: ${sessionPrice}`,
        `Name: ${draft.name.trim()}`,
        `Mobile: ${phone}`,
        "Please confirm this session.",
      ].join("\n"),
    );
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setNotice("Request copied.");
    } catch {
      setNotice("Select the request text above and copy it manually.");
    }
  }

  return (
    <form className="booking-grid" onSubmit={prepare}>
      <div className="booking-fields">
        <fieldset>
          <legend>Choose your court</legend>
          <div className="court-choices">
            {site.courts.map((c) => (
              <label className="court-choice" key={c.id}>
                <input
                  type="radio"
                  name="court"
                  value={c.id}
                  checked={draft.courtId === c.id}
                  onChange={() => change("courtId", c.id)}
                />
                <span>
                  <small>Court {c.number}</small>
                  <strong>{c.name}</strong>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Choose a session</legend>
          <label className="field">
            Date
            <input
              required
              type="date"
              min={clock.day}
              value={draft.date}
              onChange={(e) => change("date", e.target.value)}
            />
          </label>
          <div className="field-title">
            Start time{" "}
            <small>Kathmandu time · {site.hours.slotMinutes} minutes</small>
          </div>
          <div className="slots" role="radiogroup" aria-label="Start time">
            {slots.map((minute) => (
              <label className="slot" key={minute}>
                <input
                  type="radio"
                  name="slot"
                  required
                  disabled={!isFuture(minute)}
                  checked={hasSlot && minute === Number(draft.slot)}
                  onChange={() => change("slot", String(minute))}
                />
                <span>{timeLabel(minute)}</span>
              </label>
            ))}
          </div>
          {!slots.some(isFuture) && (
            <p className="hint">Select a later date for more sessions.</p>
          )}
        </fieldset>
        <fieldset>
          <legend>Your details</legend>
          <div className="contact-fields">
            <label className="field">
              Name
              <input
                autoComplete="name"
                required
                minLength={2}
                maxLength={80}
                value={draft.name}
                onChange={(e) => change("name", e.target.value)}
              />
            </label>
            <label className="field">
              Mobile number
              <input
                type="tel"
                autoComplete="tel"
                required
                maxLength={24}
                placeholder="98XXXXXXXX"
                value={draft.phone}
                onChange={(e) => change("phone", e.target.value)}
              />
            </label>
          </div>
        </fieldset>
      </div>
      <aside className="summary">
        <p className="kicker">
          <span />
          Booking request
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
            <dd>{draft.date ? dateLabel(draft.date) : "Choose a date"}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{period}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{site.hours.slotMinutes} minutes</dd>
          </div>
          <div className="summary-total">
            <dt>Session total</dt>
            <dd>{sessionPrice}</dd>
          </div>
        </dl>
        <p className="summary-note">
          Availability is confirmed by the club after you share your request.
        </p>
        {message && hasSlot ? (
          <div className="request-preview" tabIndex={-1} ref={preview}>
            <h3>Your request is ready</h3>
            <pre>{message}</pre>
            <a
              className="btn green"
              href={whatsappUrl(message)}
              target="_blank"
              rel="noreferrer"
            >
              {site.whatsapp ? "Send to club on WhatsApp" : "Share on WhatsApp"}
            </a>
            {!site.whatsapp && (
              <small>Choose your club contact in WhatsApp.</small>
            )}
            <button type="button" onClick={copy} className="text-link">
              Copy request details
            </button>
          </div>
        ) : (
          <button type="submit" className="btn green">
            Prepare request
          </button>
        )}
        <p role="status" className="notice">
          {notice}
        </p>
      </aside>
    </form>
  );
}
