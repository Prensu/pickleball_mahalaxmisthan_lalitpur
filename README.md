# Valley Pickleball Club

Website and booking system for a pickleball club in Mahalaxmisthan, Lalitpur, Nepal. Visitors see open court times and book one. The club confirms bookings in a private admin.

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **Backend:** FastAPI, SQLAlchemy 2, Alembic
- **Database:** PostgreSQL

```
Browser -> Next.js (port 3000) -> /api/* forwarded -> FastAPI (port 8000) -> PostgreSQL (port 5433)
```

## Run it locally

You need [Node.js 22.13+](https://nodejs.org), [pnpm](https://pnpm.io/installation), [uv](https://docs.astral.sh/uv/getting-started/installation/) (it also installs Python), [Docker](https://docs.docker.com/get-docker/) and Make.

**1. Set everything up** (first time only)

```sh
make setup
```

It ends with:

```
Settings: added
Courts: added 3
Admin: admin@example.com is ready
Seed finished
```

**2. Start the API and the site**

```sh
make dev
```

**3. Open the pages**

| Address | What it is |
| --- | --- |
| [localhost:3000](http://localhost:3000) | The public site |
| [localhost:3000/admin](http://localhost:3000/admin) | The admin. Your email and password are in `backend/.env`. |
| [localhost:8000/docs](http://localhost:8000/docs) | Every API route, which you can try out |

No Docker? Create a free Postgres database at [Neon](https://neon.tech), run `make env`, put its URL in `backend/.env` as `DATABASE_URL`, then run `make install migrate seed`.

## Commands

| Command | What it does |
| --- | --- |
| `make dev` | Run the API and the site |
| `make db` | Start the local database, for example after a restart |
| `make test` | Run the backend tests on a separate test database |
| `make check` | Check code style and types |
| `make build` | Build the site for production |
| `make types` | Update the frontend types after you change the API |
| `make migrate` | Apply new database migrations |

## How booking works

1. A visitor picks a court, day, length and an open time, then enters a name and Nepal mobile number.
2. The API saves the booking as **pending**, and that slot is taken straight away. The visitor gets a code such as `VP-7KQ2MD`.
3. The club opens **Admin > Bookings** and presses **Confirm**, then **WhatsApp** to send the customer a ready-made message.
4. The visitor can check or cancel the booking at `/book/status` with the code and phone number.

Two people cannot book the same slot, even at the same moment. A PostgreSQL rule called `no_overlap` refuses the second booking (see `backend/alembic/versions/0001_initial.py`).

## Where to make changes

| To change | Go to |
| --- | --- |
| Price, hours, session length, notice bar | Admin > Settings |
| Court names, descriptions, closing a court | Admin > Courts |
| Page text, FAQs, address | `frontend/src/config/site.ts` |
| WhatsApp number and social links | `frontend/.env.local` (copy `frontend/.env.example`) |
| Booking rules | `backend/app/modules/booking/service.py` |
| Admin password | Set `ADMIN_PASSWORD` in `backend/.env`, then `cd backend && uv run python seed.py --reset-password` |

Each backend feature is one folder in `backend/app/modules/`:

- `models.py`: the database tables
- `schemas.py`: what the API accepts and returns
- `router.py`: the web addresses (routes)
- `service.py`: the rules (bookings only)

## Change the database

1. Edit a `models.py` file.
2. Create a migration: `cd backend && uv run alembic revision --autogenerate --rev-id 0002 -m "add something"`
3. Read the new file in `backend/alembic/versions/`, then run `make migrate`.

## Deploy

**API and database on Render.** Choose New > Blueprint and select this repository. Render reads `render.yaml` and asks for `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10 or more characters). Check how long Render keeps a free database before you rely on it. To use Neon or Supabase instead, set `DATABASE_URL` to their connection URL.

**Site on Vercel.** Import the repository, set the root directory to `frontend`, and add:

| Variable | Value |
| --- | --- |
| `API_URL` | The Render address, such as `https://valley-pickleball-api.onrender.com` |
| `NEXT_PUBLIC_SITE_URL` | The public site address |
| `NEXT_PUBLIC_CLUB_WHATSAPP`, `NEXT_PUBLIC_CLUB_INSTAGRAM_URL`, `NEXT_PUBLIC_CLUB_FACEBOOK_URL` | The club's own accounts |

**Check the rate limits.** The API limits requests per visitor, so it must know each visitor's real IP. `TRUSTED_PROXY_COUNT` says how many proxies are in front of it. After deploying, enter a wrong admin password 11 times and find `Rate limit on` in the Render log. Your own IP should be the `TRUSTED_PROXY_COUNT`-th address from the right. If it is not, correct the number, or all visitors will share one limit.

**Optional email alerts.** Set `RESEND_API_KEY`, `EMAIL_FROM` and `NOTIFY_EMAIL` on the API to email the club about each booking and message.

**Before launch:** confirm the venue details, replace the neighborhood map link in `site.ts` with the exact pin, and make one real test booking.
