import { site } from "@/config/site";

export function timeLabel(minutes: number) {
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}
export const hoursLabel = [site.hours.open, site.hours.close]
  .map((h) => timeLabel(h * 60).replace(":00", ""))
  .join(" – ");
function formatNpr(amount: number) {
  return (
    "NPR " +
    new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount)
  );
}
export const rateLabel = formatNpr(site.hourlyRate);
export const sessionPrice = formatNpr(
  (site.hourlyRate * site.hours.slotMinutes) / 60,
);
export function whatsappUrl(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

const kathmanduClock = new Intl.DateTimeFormat("en-CA", {
  timeZone: site.timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function clubClock(now = new Date()) {
  const fields = Object.fromEntries(
    kathmanduClock.formatToParts(now).map((p) => [p.type, p.value]),
  );
  return {
    day: `${fields.year}-${fields.month}-${fields.day}`,
    minute: Number(fields.hour) * 60 + Number(fields.minute),
  };
}
export function dateLabel(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date + "T12:00:00Z"));
}
