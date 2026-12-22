"use client";
import { useEffect, useState } from "react";
import { site } from "@/config/site";
import { api, type AdminBooking, type BookingStatus } from "@/lib/api";
import { formatNpr, sessionLabel, whatsappUrl } from "@/lib/format";
import { StatusBadge } from "@/components/booking/BookingCard";
import { ManualBooking } from "@/components/admin/ManualBooking";
import { adminError, useAdminData } from "@/components/admin/useAdminData";

const PAGE_SIZE = 25;
const tabs = [
  { label: "To confirm", query: "status=pending&upcoming=true" },
  { label: "Upcoming", query: "status=confirmed&upcoming=true" },
  { label: "All", query: "" },
];

/** A ready-made WhatsApp message to tell the customer what happened. */
function customerMessage(booking: AdminBooking) {
  const { date, time } = sessionLabel(booking.start_at, booking.end_at);
  const session = `${booking.court_name}, ${date}, ${time} (${booking.code})`;
  const text = {
    pending: `we received your booking request: ${session}.`,
    confirmed: `your court is confirmed: ${session}. Total ${formatNpr(booking.total_npr)}, paid at the club. See you there!`,
    cancelled: `your booking is cancelled: ${session}. Message us to find another time.`,
  }[booking.status];
  return `Hello ${booking.customer_name}, ${text}\n${site.name}`;
}

export default function Bookings() {
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(0);
  const [isAdding, setIsAdding] = useState(false);
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  // Wait until typing pauses before searching.
  useEffect(() => {
    const timer = setTimeout(() => {
      setTerm(search);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, meta, error, reload } = useAdminData<AdminBooking[]>(
    `/bookings?${tabs[tab].query}&q=${encodeURIComponent(term)}&limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`,
  );
  const total = meta?.total ?? 0;

  async function setStatus(booking: AdminBooking, status: BookingStatus) {
    if (
      status === "cancelled" &&
      !window.confirm(`Cancel ${booking.customer_name}'s booking ${booking.code}?`)
    )
      return;
    setBusyId(booking.id);
    try {
      await api(`/bookings/${booking.id}/status`, "PATCH", { status });
      setNotice(`${booking.code} is now ${status}.`);
      // Step back if that was the last row on this page.
      if (data?.length === 1 && page > 0) setPage(page - 1);
    } catch (failure) {
      setNotice(adminError(failure).message);
    }
    await reload();
    setBusyId(null);
  }

  return (
    <>
      <div className="admin-title">
        <h1>Bookings</h1>
        <button className="btn green" onClick={() => setIsAdding(!isAdding)}>
          {isAdding ? "Close" : "Add a booking"}
        </button>
      </div>
      {isAdding && (
        <ManualBooking
          onSaved={(code) => {
            setIsAdding(false);
            setNotice(`${code} added and confirmed.`);
            reload();
          }}
        />
      )}
      <div className="admin-filters">
        <div className="tabs" role="group" aria-label="Show">
          {tabs.map(({ label }, index) => (
            <button
              key={label}
              aria-pressed={index === tab}
              onClick={() => {
                setTab(index);
                setPage(0);
                setNotice("");
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label="Search by name, phone or code"
          placeholder="Name, phone or code"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <p role="status" className="admin-notice">
        {notice}
      </p>
      {error && <p className="form-error">{error}</p>}
      {data?.length === 0 && (
        <p className="admin-empty">
          {term
            ? "No bookings match this search."
            : tab === 0
              ? "Nothing to confirm. New requests show up here."
              : "No bookings here yet."}
        </p>
      )}
      <ul className="admin-list">
        {data?.map((booking) => {
          const { date, time } = sessionLabel(booking.start_at, booking.end_at);
          const isBusy = busyId === booking.id;
          return (
            <li key={booking.id}>
              <div>
                <strong>{date}</strong>
                <span>{time}</span>
                <span>{booking.court_name}</span>
              </div>
              <div>
                <strong>{booking.customer_name}</strong>
                <a href={`tel:+977${booking.customer_phone}`}>{booking.customer_phone}</a>
                {booking.note && <em>“{booking.note}”</em>}
              </div>
              <div>
                <StatusBadge status={booking.status} />
                <span>{formatNpr(booking.total_npr)}</span>
                <small>{booking.code}</small>
              </div>
              <div className="admin-actions">
                {booking.status !== "confirmed" && (
                  <button
                    className="btn green"
                    disabled={isBusy}
                    onClick={() => setStatus(booking, "confirmed")}
                  >
                    {booking.status === "cancelled" ? "Reopen" : "Confirm"}
                  </button>
                )}
                <a
                  className="btn plain"
                  href={whatsappUrl(customerMessage(booking), "977" + booking.customer_phone)}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </a>
                {booking.status !== "cancelled" && (
                  <button
                    className="text-link"
                    disabled={isBusy}
                    onClick={() => setStatus(booking, "cancelled")}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {total > PAGE_SIZE && (
        <div className="pager">
          <button className="btn plain" disabled={page === 0} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {page + 1} of {Math.ceil(total / PAGE_SIZE)}
          </span>
          <button
            className="btn plain"
            disabled={(page + 1) * PAGE_SIZE >= total}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
