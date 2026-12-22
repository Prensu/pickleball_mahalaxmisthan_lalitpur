import { useCallback, useEffect, useRef, useState } from "react";
import { api, toApiError, type Availability } from "@/lib/api";

/** Load the open slots for a day, and refresh them when the visitor returns to the tab. */
export function useAvailability(date: string) {
  const [day, setDay] = useState<Availability | null>(null);
  const [error, setError] = useState("");
  const latest = useRef(date);

  const reload = useCallback(async () => {
    latest.current = date;
    if (!date) return;
    try {
      const data = await api<Availability>(`/availability?date=${date}`);
      // Ignore a slow answer for a day that is no longer selected.
      if (latest.current !== date) return;
      setDay(data);
      setError("");
    } catch (failure) {
      if (latest.current === date) setError(toApiError(failure).message);
    }
  }, [date]);

  useEffect(() => {
    setError("");
    reload();
    window.addEventListener("focus", reload);
    return () => window.removeEventListener("focus", reload);
  }, [reload]);

  return { day: day?.date === date ? day : null, error, reload };
}

/** Can a booking of `sessions` back-to-back slots start at this index? */
export function isOpen(
  slots: { available: boolean }[],
  index: number,
  sessions: number,
) {
  const wanted = slots.slice(index, index + sessions);
  return wanted.length === sessions && wanted.every((slot) => slot.available);
}
