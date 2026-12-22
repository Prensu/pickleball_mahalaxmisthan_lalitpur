import type { ClubSettings } from "@/lib/api";
import { site } from "@/config/site";

/** "06:30" -> 390 */
export function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}
/** 390 -> "6:30 AM" */
export function timeLabel(minutes: number) {
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}
export function hoursLabel(settings: ClubSettings) {
  return [settings.open_time, settings.close_time]
    .map((time) => timeLabel(toMinutes(time)).replace(":00", ""))
    .join(" – ");
}
export function formatNpr(amount: number) {
  return "NPR " + new Intl.NumberFormat("en-US").format(amount);
}
export function durationLabel(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = minutes / 60;
  return hours === 1 ? "1 hour" : `${hours} hours`;
}
export function whatsappUrl(message: string, number: string = site.whatsapp) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

const kathmanduClock = new Intl.DateTimeFormat("en-CA", {
  timeZone: site.timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
/** Today's date in Kathmandu, as "2026-01-31". */
export function clubToday() {
  return kathmanduClock.format(new Date());
}
/** The first day worth showing: today, or tomorrow once today's last session has started. */
export function firstBookableDay(settings: ClubSettings) {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: site.timeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
  const lastStart = toMinutes(settings.close_time) - settings.slot_minutes;
  const today = clubToday();
  return toMinutes(time) < lastStart ? today : addDays(today, 1);
}
export function addDays(date: string, days: number) {
  const next = new Date(date + "T12:00:00Z");
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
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

/** Show UTC times from the API as Kathmandu dates and times. */
export function sessionLabel(startAt: string, endAt: string) {
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: site.timeZone,
    hour: "numeric",
    minute: "2-digit",
  });
  const start = new Date(startAt);
  return {
    date: dateLabel(kathmanduClock.format(start)),
    time: `${time.format(start)} – ${time.format(new Date(endAt))}`,
  };
}
export function dateTimeLabel(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: site.timeZone,
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
}
