# Valley Pickleball Club

A public website for a pickleball club in Mahalaxmisthan, Lalitpur, Nepal. Visitors can explore three outdoor courts, learn about memberships and tournaments, and send a court request through WhatsApp.

The site uses Next.js 16 App Router, React 19, TypeScript, and Tailwind CSS 4. It exports static files and runs without a database or API server.

## Run locally

Install Node.js 22.13 or later, pnpm 11.5.2, and Make. From the repository root, run

```sh
make install
make dev
```

Open [localhost:3000](http://localhost:3000). You can preview the site without configuring any external services.

| From the repository root | From `frontend/` | Purpose |
| --- | --- | --- |
| `make install` | `pnpm install --frozen-lockfile` | Install the locked dependencies |
| `make dev` | `pnpm dev` | Start the development server |
| `make check` | `pnpm typecheck` | Generate route types and check TypeScript |
| `make build` | `pnpm build` | Export the site to `frontend/out/` |

## How booking works

1. Select a court on the homepage or open [Book Now](http://localhost:3000/book/) directly.
2. Choose a date and time, then enter a name and Nepal mobile number. The form filters past start times using the Kathmandu time zone.
3. Review the court, time, and price. Copy the request or open WhatsApp to send it.

**The club confirms availability manually.** The site does not track live availability or reserve a slot when a visitor prepares a request.

## Configure the site

For local overrides, copy [the environment template](frontend/.env.example) to `frontend/.env.local` if that file does not already exist.

```sh
cp -n frontend/.env.example frontend/.env.local
```

These settings are public and embedded at build time. Keep secrets out of them. Restart the development server after edits and rebuild before deploying changes.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_CLUB_WHATSAPP` | Club number with country code. Leave blank to let visitors select a recipient. |
| `NEXT_PUBLIC_SITE_URL` | Public origin for metadata, sitemap, and robots. Defaults to `http://localhost:3000`. |
| `NEXT_PUBLIC_CLUB_INSTAGRAM_URL` | Full Instagram profile URL |
| `NEXT_PUBLIC_CLUB_FACEBOOK_URL` | Full Facebook page URL |
| `NEXT_PUBLIC_NEWSLETTER_FORM_URL` | Newsletter endpoint that accepts a POST with an `email` field |

## Where to make changes

| Path | What it controls |
| --- | --- |
| [Club configuration](frontend/src/config/site.ts) | Venue, map, hours, pricing, court descriptions, memberships, tournaments, and FAQs |
| [App routes](frontend/src/app/) | Home, About, Membership, Book Now, Tournament, and metadata |
| [Booking components](frontend/src/components/booking/) | Court selection and request form |
| [Site components](frontend/src/components/site/) | Shared page sections, navigation, and footer |
| [Images](frontend/public/images/) | Court photos and other site imagery |

## Build and deploy

Run `make check` and `make build` before publishing. The [GitHub Actions workflow](.github/workflows/frontend.yml) runs both after installing dependencies on relevant pushes and pull requests.

Set the public environment variables in your build environment. On Vercel, select `frontend` as the project root. For a static host, publish the contents of `frontend/out/` and enable directory index serving for routes such as `/book/`.

Before launch, verify the venue details, replace the neighborhood map link with the exact court pin, and confirm the hours and rates. Open a test request in WhatsApp to check the recipient and message before sending.
