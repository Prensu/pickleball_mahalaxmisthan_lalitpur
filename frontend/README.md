# Frontend

The Next.js site and the club admin. Setup and deploy steps are in the [main README](../README.md).

| Path | What is in it |
| --- | --- |
| `src/app/(site)/` | Public pages |
| `src/app/(admin)/admin/` | Admin pages: bookings, messages, courts, settings |
| `src/components/booking/` | Booking form, slot loading, booking lookup |
| `src/components/forms/` | Shared inputs, contact and newsletter forms |
| `src/config/site.ts` | Page text, address and links |
| `src/lib/api.ts` | Calls to the API from the browser |
| `src/lib/club.ts` | Loads prices, hours and courts on the server, refreshed every minute |
| `src/types/api.d.ts` | Generated from the API by `make types`. Do not edit by hand. |
| `src/proxy.ts` | Sends signed-out visitors from `/admin` to the login page |
| `next.config.ts` | Forwards `/api/*` to FastAPI |
