import type { Booking, BookingStatus } from "@/lib/api";
import { formatNpr, sessionLabel } from "@/lib/format";

const statusText: Record<BookingStatus, string> = {
  pending: "Waiting for the club",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`badge ${status}`}>{statusText[status]}</span>;
}

export function BookingCard({
  booking,
  children,
}: {
  booking: Booking;
  children?: React.ReactNode;
}) {
  const session = sessionLabel(booking.start_at, booking.end_at);
  return (
    <div className="summary booking-card">
      <StatusBadge status={booking.status} />
      <p className="booking-code">{booking.code}</p>
      <dl>
        <div>
          <dt>Court</dt>
          <dd>{booking.court_name}</dd>
        </div>
        <div>
          <dt>Date</dt>
          <dd>{session.date}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{session.time}</dd>
        </div>
        <div className="summary-total">
          <dt>Pay at the club</dt>
          <dd>{formatNpr(booking.total_npr)}</dd>
        </div>
      </dl>
      {children}
    </div>
  );
}
