# GigFlow

Lead management dashboard built with the MERN stack and TypeScript. Sales users
track their own pipeline; admins see everything. Includes JWT auth, server-side
filtering and pagination, CSV export, and a dark mode that actually remembers
your preference.

Built as the Full Stack Internship assignment for ServiceHive.

## Stack

- **Frontend** — React 18, Vite, TypeScript, TailwindCSS, TanStack Query,
  Zustand, React Router, React Hook Form, Zod
- **Backend** — Node 20, Express, TypeScript, Mongoose, JWT, bcrypt, Zod
- **Infra** — MongoDB 7, Docker, Nginx (for the production client build)

## Layout

```
.
├── client/                 React + Vite SPA
│   ├── src/app             routing & providers
│   ├── src/components      ui/, layout/, leads/
│   ├── src/features        auth/, leads/ (api + store)
│   ├── src/hooks           useDebounce, useLeads, useTheme
│   ├── src/pages           auth/, dashboard/, leads/
│   ├── src/services/api.ts axios instance + interceptors
│   └── src/types, utils
├── server/                 Express API
│   └── src/
│       ├── common          middlewares, utils, shared types
│       ├── config          env validation, db connection
│       ├── modules/auth    register / login / me
│       ├── modules/leads   CRUD + filters + export
│       └── modules/users
└── docker-compose.yml
```

Each backend module follows controller → service → repository, with Zod
schemas living next to the routes that use them.

## Running it

A detailed walkthrough (including troubleshooting) lives in
[`docs/SETUP.md`](docs/SETUP.md). Quick version below.

### With Docker

```bash
cp server/.env.example server/.env       # fill in JWT secrets first
docker compose up --build
```

| Service  | URL                              |
|----------|----------------------------------|
| Web      | http://localhost                 |
| API      | http://localhost:5000/api        |
| Mongo    | mongodb://localhost:27017        |

The Nginx container proxies `/api` to the server, so the frontend doesn't need
a different base URL in Docker.

### Locally

Mongo needs to be running somewhere reachable — either `docker compose up mongo`
or your own install.

```bash
# api
cd server
cp .env.example .env
npm install
npm run dev          # http://localhost:5000

# web (separate shell)
cd client
cp .env.example .env
npm install
npm run dev          # http://localhost:5173
```

## Environment

`server/.env`

| Key                       | Notes                                        |
|---------------------------|----------------------------------------------|
| `PORT`                    | defaults to `5000`                           |
| `NODE_ENV`                | `development` / `production` / `test`        |
| `MONGODB_URI`             | full connection string                       |
| `JWT_ACCESS_SECRET`       | 16+ characters                               |
| `JWT_ACCESS_EXPIRES_IN`   | e.g. `15m`                                   |
| `JWT_REFRESH_SECRET`      | 16+ characters                               |
| `JWT_REFRESH_EXPIRES_IN`  | e.g. `7d`                                    |
| `CORS_ORIGIN`             | comma-separated allow-list                   |
| `BCRYPT_SALT_ROUNDS`      | default `10`                                 |

`client/.env`

| Key                  | Notes                                |
|----------------------|--------------------------------------|
| `VITE_API_BASE_URL`  | e.g. `http://localhost:5000/api`     |

## Authentication & roles

Two roles: `admin` and `sales`. Set the role on register by passing it in the
body — there is no public role-promotion endpoint by design.

- Sales users can list, view, create, and update **their own** leads.
- Admins can do everything across all leads, including delete.
- The DELETE endpoint is gated by middleware, not just hidden in the UI.

Tokens are issued in pairs (access + refresh). The access token carries
`{ sub, role, type: 'access' }`; both are signed with separate secrets so a
leaked refresh secret can't be used to mint access tokens or vice versa. The
client stores them via Zustand's `persist` middleware and attaches the access
token through an Axios request interceptor. A 401 response clears the session
and bounces the user back to `/login`.

## API

Full request/response reference with curl examples lives in
[`docs/API.md`](docs/API.md). Quick summary below.

Base URL: `/api`. Successful responses are wrapped as
`{ success: true, message, data, meta? }`. Errors come back as
`{ success: false, message, details? }` with the appropriate status code.

### Auth

| Method | Path             | Body                              |
|--------|------------------|-----------------------------------|
| POST   | `/auth/register` | `{ name, email, password, role? }`|
| POST   | `/auth/login`    | `{ email, password }`             |
| GET    | `/auth/me`       | —                                 |

Auth routes are rate-limited (30 requests per 15 minutes per IP).

### Leads

Everything below requires `Authorization: Bearer <accessToken>`.

| Method | Path                | Description                                      |
|--------|---------------------|--------------------------------------------------|
| GET    | `/leads`            | Paginated list — see query params below          |
| GET    | `/leads/:id`        | Single lead                                      |
| POST   | `/leads`            | `{ name, email, status?, source }`               |
| PATCH  | `/leads/:id`        | Partial update (must include at least one field) |
| DELETE | `/leads/:id`        | Admin only                                       |
| GET    | `/leads/export`     | CSV of the current filter set                    |

Query params on list/export: `status`, `source`, `search` (matches `name` or
`email`, case-insensitive, regex special chars escaped), `sort` (`latest` /
`oldest`), `page`, `limit` (defaults: 1 / 10).

The `meta` block on the list response:

```json
{ "total": 137, "page": 3, "limit": 10, "totalPages": 14 }
```

### Misc

- `GET /health` — liveness probe used by docker-compose and load balancers.

## Frontend notes

- Filters live in a small Zustand store. Any non-page change resets `page` to 1
  so you don't end up on page 7 of a freshly filtered set.
- The search input is debounced (400 ms) before it hits the query store.
- `useLeadsQuery` uses TanStack Query's `placeholderData: prev` so pagination
  feels instant — the previous page stays on screen while the next one loads.
- Theme state is held in a context, persisted to `localStorage`, and falls back
  to `prefers-color-scheme` for first-time visitors.
- The CSV export endpoint is streamed straight into a Blob and downloaded via a
  temporary `<a>` element; no server-side filesystem involvement.

## Scripts

### `server/`

| Script              | What it does                  |
|---------------------|-------------------------------|
| `npm run dev`       | `tsx watch src/server.ts`     |
| `npm run build`     | `tsc -p tsconfig.json`        |
| `npm start`         | run compiled JS from `dist/`  |
| `npm run typecheck` | `tsc --noEmit`                |

### `client/`

| Script              | What it does           |
|---------------------|------------------------|
| `npm run dev`       | Vite dev server        |
| `npm run build`     | TS build + Vite build  |
| `npm run preview`   | preview the build      |
| `npm run typecheck` | `tsc --noEmit`         |

## Seeding two accounts

There's no seed script — just hit the register endpoint twice:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@gigflow.dev","password":"Passw0rd!","role":"admin"}'

curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Sara","email":"sara@gigflow.dev","password":"Passw0rd!","role":"sales"}'
```

## Deployment

- **API** — anything that runs Node 20. `npm run build` then `npm start`. Set
  every variable from `server/.env.example`; `CORS_ORIGIN` must include the
  deployed frontend URL.
- **Web** — Vercel/Netlify/Cloudflare Pages. Build command `npm run build`,
  output `dist/`, env `VITE_API_BASE_URL` pointing at the deployed API.
- **DB** — MongoDB Atlas works out of the box; whitelist the API host.

## License

MIT
