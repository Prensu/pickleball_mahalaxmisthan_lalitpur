import type { components } from "@/types/api";

// These types come from the FastAPI code. Run `make types` after changing the API.
type Schemas = components["schemas"];
export type Court = Schemas["CourtOut"];
export type CourtInput = Schemas["CourtIn"];
export type ClubSettings = Schemas["SettingsOut"];
export type Availability = Schemas["AvailabilityOut"];
export type Booking = Schemas["BookingOut"];
export type AdminBooking = Schemas["BookingAdminOut"];
export type BookingInput = Schemas["BookingIn"];
export type BookingStatus = Booking["status"];
export type ContactInput = Schemas["ContactIn"];
export type ContactMessage = Schemas["ContactOut"];
export type Subscriber = Schemas["SubscriberOut"];
export type Admin = Schemas["AdminOut"];
export type PageMeta = Schemas["PageMeta"];

/** An error from the API. `detail` maps field names to messages. */
export class ApiError extends Error {
  constructor(
    public code: number,
    message: string,
    public detail: Record<string, string> = {},
  ) {
    super(message);
  }
}

/** Call the API from the browser and get back { data, meta }. */
export async function request<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<{ data: T; meta: PageMeta | null }> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "No connection. Check your internet and try again.");
  }
  const json = await response.json().catch(() => null);
  if (!response.ok || !json) {
    throw new ApiError(
      response.status,
      json?.message ??
        "The booking service is not responding. Please try again shortly.",
      json?.detail ?? {},
    );
  }
  return json;
}

/** The same call when you only need the data. */
export async function api<T>(path: string, method = "GET", body?: unknown) {
  return (await request<T>(path, method, body)).data;
}

export function toApiError(error: unknown) {
  return error instanceof ApiError
    ? error
    : new ApiError(0, "Something went wrong. Please try again.");
}
