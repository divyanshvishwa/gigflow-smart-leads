# GigFlow API

Base URL: `http://localhost:5000/api`

All responses use the envelope:

```json
{ "success": true, "message": "...", "data": <payload>, "meta": <optional> }
```

Errors look like:

```json
{ "success": false, "message": "Validation failed", "details": [ ... ] }
```

Status codes follow REST conventions — `400` for validation, `401` for missing/invalid token, `403` for RBAC denial, `404` for missing resources, `409` for duplicate email, `429` for rate-limit, `500` for unexpected failures.

---

## Auth

### Register

`POST /auth/register` — public, rate-limited (30 / 15 min)

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@gigflow.dev","password":"Passw0rd!","role":"admin"}'
```

| Field    | Type     | Notes                                                 |
|----------|----------|-------------------------------------------------------|
| name     | string   | 2–80 chars                                            |
| email    | string   | unique, lowercased server-side                        |
| password | string   | min 6 chars                                           |
| role     | enum     | `admin` \| `sales` (optional, defaults to `sales`)    |

**201 Created**

```json
{
  "success": true,
  "message": "Account created",
  "data": {
    "user": { "id": "...", "name": "Admin", "email": "admin@gigflow.dev", "role": "admin", "createdAt": "...", "updatedAt": "..." },
    "tokens": { "accessToken": "<jwt>", "refreshToken": "<jwt>" }
  }
}
```

### Login

`POST /auth/login` — public, rate-limited

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gigflow.dev","password":"Passw0rd!"}'
```

Same response shape as register. `401 Unauthorized` on bad credentials.

### Current user

`GET /auth/me` — requires `Authorization: Bearer <accessToken>`

```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

Returns the `User` object.

---

## Leads

Every endpoint below requires `Authorization: Bearer <accessToken>`. Sales users
are automatically scoped to leads they own (`ownerId === user.id`); admins see
all leads.

### List

`GET /leads`

Query parameters (all optional):

| Param   | Type   | Allowed values                    | Default   |
|---------|--------|-----------------------------------|-----------|
| status  | enum   | `New` `Contacted` `Qualified` `Lost` | —         |
| source  | enum   | `Website` `Instagram` `Referral`  | —         |
| search  | string | matches `name` OR `email`, case-insensitive | —     |
| sort    | enum   | `latest` `oldest`                 | `latest`  |
| page    | int    | ≥ 1                               | `1`       |
| limit   | int    | 1–100                             | `10`      |

```bash
curl "http://localhost:5000/api/leads?status=New&search=acme&page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

**200 OK**

```json
{
  "success": true,
  "message": "Leads list",
  "data": [
    {
      "id": "65f3...",
      "name": "Acme Corp",
      "email": "hello@acme.dev",
      "status": "New",
      "source": "Website",
      "ownerId": "...",
      "createdAt": "2026-05-16T05:53:16.918Z",
      "updatedAt": "2026-05-16T05:53:16.918Z"
    }
  ],
  "meta": { "total": 137, "page": 1, "limit": 10, "totalPages": 14 }
}
```

### Get one

`GET /leads/:id`

```bash
curl http://localhost:5000/api/leads/65f3aa0a13b9c1e1a4f2d918 \
  -H "Authorization: Bearer $TOKEN"
```

`404` if the lead doesn't exist or the requester (sales) doesn't own it.

### Create

`POST /leads`

```bash
curl -X POST http://localhost:5000/api/leads \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Acme Corp","email":"hello@acme.dev","source":"Website","status":"New"}'
```

| Field  | Required | Notes                                  |
|--------|----------|----------------------------------------|
| name   | yes      | 2–120 chars                            |
| email  | yes      | valid email                            |
| source | yes      | enum (see above)                       |
| status | no       | enum, defaults to `New`                |

`ownerId` is set from the JWT — clients cannot spoof it. Returns the created lead with `201 Created`.

### Update

`PATCH /leads/:id`

```bash
curl -X PATCH http://localhost:5000/api/leads/65f3aa0a13b9c1e1a4f2d918 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"Qualified"}'
```

Partial body — at least one of `name`, `email`, `status`, `source` is required. Sales users can only update their own leads.

### Delete

`DELETE /leads/:id` — **admin only**

```bash
curl -X DELETE http://localhost:5000/api/leads/65f3aa0a13b9c1e1a4f2d918 \
  -H "Authorization: Bearer $TOKEN"
```

Returns `204 No Content`. `403 Forbidden` if the caller's role isn't `admin`.

### Export CSV

`GET /leads/export`

Accepts the same filter params as `GET /leads` minus `page` and `limit` — the export always covers the entire filtered set.

```bash
curl "http://localhost:5000/api/leads/export?status=Qualified" \
  -H "Authorization: Bearer $TOKEN" \
  -o leads.csv
```

Returns `text/csv` with `Content-Disposition: attachment`. Columns: `id, name, email, status, source, ownerId, createdAt, updatedAt`.

---

## Health

`GET /health` — public, no auth.

```json
{ "status": "ok", "uptime": 42.13 }
```
