import type { ClubSettings, Court } from "@/lib/api";
import { site } from "@/config/site";

// Used only by server components, to put live prices, hours and courts in the page.
const API_URL = process.env.API_URL || "http://localhost:8000";

// Shown when the API is off during development or while the site is being built.
const fallbackSettings: ClubSettings = {
  price_per_hour: 1300,
  open_time: "06:00",
  close_time: "22:00",
  slot_minutes: 60,
  max_days_ahead: 30,
  announcement: "",
};
const fallbackCourts: Court[] = site.fallbackCourts.map((court, index) => ({
  ...court,
  id: index + 1,
  is_active: true,
  sort_order: index + 1,
}));

async function load<T>(path: string, fallback: T): Promise<T> {
  try {
    const response = await fetch(`${API_URL}/api/v1${path}`, {
      next: { revalidate: 60 }, // admin changes appear within about a minute
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`${path} returned ${response.status}`);
    return (await response.json()).data;
  } catch (error) {
    const isLive =
      process.env.NODE_ENV === "production" &&
      process.env.NEXT_PHASE !== "phase-production-build";
    // On the live site, failing here makes Next.js keep serving the last good page.
    // That is better than showing an old price from this file.
    if (isLive) throw error;
    console.warn(`API not reachable, using default content for ${path}`);
    return fallback;
  }
}

export const getSettings = () => load("/settings", fallbackSettings);
export const getCourts = () => load("/courts", fallbackCourts);
