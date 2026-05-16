# Setup Guide

This walks through getting GigFlow running on a fresh machine. Pick the path
that matches your environment.

## Prerequisites

| Tool        | Version   | Why                                  |
|-------------|-----------|--------------------------------------|
| Node.js     | 20 or 24  | runs the API and builds the frontend |
| npm         | 10+       | comes with Node                      |
| MongoDB     | 6 or 7    | data store                           |
| Docker      | optional  | only for the containerised path      |
| Git         | any       | to clone the repo                    |

Verify in a terminal:

```bash
node --version
npm --version
mongod --version    # or: docker --version
```

---

## Path A — Local (no Docker)

This is the fastest setup if MongoDB is already installed on your machine.

### 1. Clone the repo

```bash
git clone <your-repo-url> gigflow-smart-leads
cd gigflow-smart-leads
```

### 2. Make sure MongoDB is running

- **Windows** — installed as a service. Check with `Get-Service MongoDB`. Start
  it with `Start-Service MongoDB` if it's stopped.
- **macOS (Homebrew)** — `brew services start mongodb-community`
- **Linux (systemd)** — `sudo systemctl start mongod`

The default connection string `mongodb://localhost:27017/gigflow` will create the
`gigflow` database automatically on first write.

### 3. Configure the backend

```bash
cd server
cp .env.example .env
```

Open `server/.env` and set both JWT secrets to random strings (16+ chars).
Generate strong ones with Node:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Run it twice — once for `JWT_ACCESS_SECRET`, once for `JWT_REFRESH_SECRET`.

### 4. Install + start the API

```bash
npm install
npm run dev
```

You should see `Server listening on http://localhost:5000`. Leave this terminal
open.

### 5. Install + start the frontend

In a **second** terminal:

```bash
cd gigflow-smart-leads/client
cp .env.example .env
npm install
npm run dev
```

Vite prints `Local: http://localhost:5173/`. Open that URL in your browser.

### 6. Create the first user

The UI form defaults to the `sales` role. To create an admin, use curl:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@gigflow.dev","password":"Passw0rd!","role":"admin"}'
```

On Windows PowerShell, write the body to a file first to avoid quoting issues:

```powershell
'{"name":"Admin","email":"admin@gigflow.dev","password":"Passw0rd!","role":"admin"}' |
  Out-File -Encoding ascii -NoNewline body.json
curl.exe -X POST http://localhost:5000/api/auth/register `
  -H "Content-Type: application/json" --data-binary "@body.json"
Remove-Item body.json
```

Then log in at http://localhost:5173 with those credentials.

---

## Path B — Docker

Requires Docker Desktop (or any Docker engine + Compose v2). This path needs
zero local Node or MongoDB installs.

### 1. Clone and configure

```bash
git clone <your-repo-url> gigflow-smart-leads
cd gigflow-smart-leads
cp server/.env.example server/.env
```

Fill in the two JWT secrets in `server/.env` as described above. Leave
`MONGODB_URI` set to `mongodb://mongo:27017/gigflow` — `mongo` is the service
name in `docker-compose.yml`.

### 2. Build and start

```bash
docker compose up --build
```

First run takes a few minutes (downloads `node:20-alpine`, `nginx:1.27-alpine`,
`mongo:7`, installs deps, builds the frontend). Subsequent runs are fast thanks
to layer caching.

You'll see logs from all three containers. The stack is ready when you see
`Server listening on http://0.0.0.0:5000`.

| Service | URL                       |
|---------|---------------------------|
| Web     | http://localhost          |
| API     | http://localhost:5000/api |
| Mongo   | mongodb://localhost:27017 |

The web container's Nginx proxies `/api` to the server container, so the
frontend doesn't need a separate API URL.

### 3. Create the first user

Same curl call as in Path A — point it at `http://localhost:5000` from your
host.

### 4. Stopping

`Ctrl+C` in the docker-compose terminal, then optionally `docker compose down`
to remove the containers. Data persists in the named volume `gigflow_mongo_data`
across restarts. To wipe the database, `docker compose down -v`.

---

## Common issues

**`Could not read package.json`** — you ran `npm` from the repo root. `cd` into
`server/` or `client/` first; each has its own `package.json`.

**`EADDRINUSE: address already in use 5000`** — another process is on port
5000. Either stop it (`netstat -ano | findstr :5000` then kill the PID) or set a
different `PORT` in `server/.env`.

**`MongooseServerSelectionError`** — MongoDB isn't running, or `MONGODB_URI`
points somewhere it can't reach. Check the service and the URI host.

**Login says "Invalid credentials"** — the account doesn't exist or the password
is wrong. There's no password recovery flow; register again with a different
email, or drop the user from Mongo and re-register.

**CORS errors in the browser** — the frontend URL isn't in `CORS_ORIGIN`. Add
it (comma-separated for multiple) and restart the server.

**Validation errors on register** — password must be 6+ chars, email must be
valid, name must be 2+ chars. Server returns 400 with a `details` array listing
each failed field.

---

## Useful scripts

### Backend (`server/`)

```bash
npm run dev          # tsx watch, hot reload
npm run build        # tsc → dist/
npm start            # node dist/server.js
npm run typecheck    # tsc --noEmit
```

### Frontend (`client/`)

```bash
npm run dev          # vite dev server
npm run build        # tsc + vite build → dist/
npm run preview      # serve the production build locally
npm run typecheck    # tsc --noEmit
```

---

## Where to go next

- API reference and examples — [`docs/API.md`](API.md)
- Architecture overview, env vars, and deployment notes — [`README.md`](../README.md)
