# Valley Pickleball Club

A static Next.js App Router frontend in TypeScript with Tailwind CSS 4. The public routes are Home, About, Membership, Book Now and Tournament. The design uses a working club identity, original illustrative court imagery and sample venue details from the project handoff.

## Run locally

Use Node.js 22.13 or later and pnpm 11.5.2. From this directory run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. Run `pnpm typecheck` to check TypeScript and `pnpm build` to generate the deployable site in `out/`. On Vercel, select `frontend` as the root directory.

## Configure the club

Edit `src/config/site.ts` for the business identity, venue, hours, prices, court descriptions, membership copy, tournament information and FAQs. The map currently points to the Mahalaxmisthan neighborhood. Replace it with the venue pin when available. Court images are in `public/images/`.

Copy `.env.example` to `.env.local` to configure the following public values. Restart the development server or rebuild the export after changing them.

| Variable                    | Purpose                                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_CLUB_WHATSAPP` | The club's international number, including country code. With an empty value, WhatsApp prompts the visitor to choose a contact. |
| `NEXT_PUBLIC_SITE_URL`      | The public origin used for the sitemap, robots and social metadata. Defaults to localhost during development.                   |

## Booking

The booking page carries the selected court across from the homepage. It filters past start times in the Kathmandu time zone and prepares a request with the court, date, time, price, name and Nepal mobile number. The visitor can copy the request or share it on WhatsApp. The club confirms availability in conversation. The form keeps personal details in memory until the page is left.

Routes and metadata are in `src/app`. Shared site sections are in `src/components/site`, the interactive request flow is in `src/components/booking`, and formatting helpers are in `src/lib`.
