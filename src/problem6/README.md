# Problem 6 — Realtime Leaderboard Module (NestJS)

> **Goal**: Design a backend module for a website leaderboard that shows the **top 10 scores** with **live updates**, and that **prevents unauthorized score inflation**.

This document is a self‑contained specification for a NestJS API module. It includes:

- High‑level architecture
- Data model
- API specification (HTTP + WebSocket)
- Security & anti‑abuse measures
- Consistency, idempotency, and rate limiting
- Operational notes (observability, testing, deployment)

Accompanying **diagrams** are included at [`./diagrams.md`](./diagrams.md) with detailed Mermaid sequence diagrams and flowcharts.

---

## 1) High‑Level Architecture

### Components

- **API Gateway (NestJS)** — Terminates TLS, validates auth (JWT), rate limits, and forwards requests to module controllers.
- **Scores Module (NestJS)** — Owns HTTP endpoints and application logic for score updates and reads.
- **Realtime Gateway (NestJS WebSocket/SSE)** — Pushes leaderboard updates to connected clients. Internally uses Redis Pub/Sub for fan‑out at scale.
- **Redis** —
  - **ZSET** for fast leaderboard queries (top N, rank lookup).
  - **Pub/Sub** for broadcasting score changes to API instances and the realtime gateway.
  - **Cache** for read‑heavy operations.
- **PostgreSQL** — Source of truth for **Users**, **ScoreEvents**, and **UserScores** (transactional consistency + audit).
- **Anti‑Abuse Guard** — HMAC signature verification, timestamp/nonce replay protection, idempotency keys, server‑side score calculation rules, and quotas.
- **Observability** — Structured logs, Prometheus metrics, and request tracing.

### Why this shape?

- **Redis ZSET** → O(log N) updates & O(K) reads for the top 10.
- **WebSocket/SSE + Pub/Sub** → low‑latency updates to any number of clients.
- **DB + event log** → preserves auditability and enables reconciliation if Redis is flushed.
- **Server‑computed deltas** → client cannot specify score increments directly.

See the detailed diagrams at [`./diagrams.md`](./diagrams.md).

---

## 2) Data Model

### Tables

**users**

```
id              UUID (PK)
display_name    TEXT NOT NULL
created_at      TIMESTAMPTZ DEFAULT now()
```

**user_scores**

```
user_id         UUID (PK, FK users.id)
score           BIGINT NOT NULL DEFAULT 0
updated_at      TIMESTAMPTZ DEFAULT now()
```

**score_events**

```
id              UUID (PK)                         -- action/event id; also used for idempotency
user_id         UUID (FK users.id)                -- owner of the score change
source          TEXT NOT NULL                     -- e.g., "game", "quest", "referral"
delta           INTEGER NOT NULL                  -- server computed; never taken from client
metadata        JSONB                             -- optional diagnostic data
signature       TEXT NOT NULL                     -- raw signature received (for audit)
created_at      TIMESTAMPTZ DEFAULT now()
```

**Indexes**

- `score_events (id)` unique (idempotency)
- `user_scores (score DESC)` for infrequent DB fallbacks
- `score_events (user_id, created_at DESC)` for user history

### Redis Keys

- `lb:zset:global` — ZSET mapping `user_id -> total_score`
- `lb:cache:top10` — JSON blob of top 10 (TTL ~ 2–5s)
- `lb:pub:events` — Pub/Sub channel for `{ userId, newScore }`

---

## 3) API Specification

All endpoints are under `/v1` and require a Bearer **JWT** created by our auth service. Scores **cannot** be changed without a valid JWT and HMAC **proof-of-action**.

### Headers (common)

- `Authorization: Bearer <JWT>` — logged‑in user token.
- `X-Idempotency-Key: <uuid>` — **required** for mutating requests (also duplicated as `score_events.id`).
- `X-Signature: <base64(hmac_sha256(secret, signing_string))>` — **required**, see **Proof of Action**.
- `X-Timestamp: <unix_ms>` and `X-Nonce: <uuid>` — **required** for replay protection.

**Signing String**

```
METHOD\nPATH\n{canonical_json_body}\n{timestamp}\n{nonce}
```

- Shared **per‑client secret** is stored server‑side; rotate regularly.
- Reject if timestamp skew > 2 minutes or nonce already used within a 10‑minute window (store in Redis with TTL).

### 3.1 POST `/v1/score-events`

Increase a user’s score due to a completed action. The server **computes the delta** using a rule table and **never trusts the client‑provided delta**.

**Request Body**

```json
{
  "actionId": "c1f3f4b4-5fd0-4f45-a510-7d2ad0f2e7a7",
  "userId": "7d5a0f3a-0f6b-4ff7-8e3f-7b8a9aa42f8b",
  "source": "game",
  "actionType": "win_match",
  "metadata": { "matchId": "M-12345", "map": "desert" }
}
```

**Processing (atomic):**

1. Validate JWT user matches `userId` (or allow server‑to‑server scope).
2. Verify HMAC (`X-Signature`) + timestamp + nonce.
3. Enforce **idempotency** using `actionId` (conflict → return previous result).
4. Compute `delta = rules.compute(actionType, metadata)`; reject if rule not found or user violates quota.
5. Insert `score_events` row (`id = actionId`, store raw signature for audit).
6. Upsert `user_scores` and increment total.
7. Update Redis ZSET + invalidate `lb:cache:top10` and publish event.
8. Emit realtime message via Pub/Sub → WebSocket gateway.

**Response 200**

```json
{
  "userId": "7d5a0f3a-0f6b-4ff7-8e3f-7b8a9aa42f8b",
  "newScore": 1540,
  "appliedDelta": 50,
  "leaderboardRank": 9,
  "updatedAt": "2025-09-06T00:00:00.000Z"
}
```

**Errors**

- `401` invalid/expired JWT
- `403` bad signature / replay / quota exceeded
- `409` idempotency key seen with different payload
- `422` invalid actionType / rules not found

### 3.2 GET `/v1/leaderboard/top?limit=10`

Returns top **N** entries (default 10) from Redis ZSET, falling back to DB if cache is cold.

**Response**

```json
{
  "items": [
    { "userId": "a1", "displayName": "Alice", "score": 4340, "rank": 1 },
    { "userId": "b2", "displayName": "Bob", "score": 4110, "rank": 2 }
  ],
  "generatedAt": "2025-09-06T00:00:00.000Z"
}
```

### 3.3 GET `/v1/users/:id/score`

Returns the user’s current score and leaderboard rank (reads from Redis ZSET, with DB fallback).

---

## 4) Realtime Updates

### WebSocket (NestJS Gateway)

- **Path**: `/ws`
- **Auth**: JWT in query or `Authorization` header during upgrade.
- **Subscribe**:
  - `leaderboard:top10:subscribe` — server replies with initial snapshot and pushes diffs.
- **Server Emitted Event**:
  - `leaderboard.updated` payload:
    ```json
    {
      "items": [{ "userId": "...", "displayName": "...", "score": 123 }],
      "version": 42
    }
    ```
- **Scaling**: All API pods subscribe to Redis Pub/Sub; gateway broadcasts to connected sockets.

> Alternative transport: **SSE** endpoint `/v1/leaderboard/stream` if WebSockets are restricted.

---

## 5) Security & Anti‑Abuse

1. **Server‑computed deltas** via rule table; **never** accept client‑provided `delta`.
2. **HMAC + timestamp + nonce** protects against request tampering & replay.
3. **Idempotency** (UUID) ensures “at‑most‑once” application per action.
4. **JWT scopes** — user‑initiated calls must use end‑user JWT; automated systems use service tokens.
5. **Rate limiting** per `userId`, `ip`, and `actionType` (Redis token bucket).
6. **Quotas** (e.g., max wins per minute) to mitigate scripted abuse.
7. **Audit** — persist raw signature, IP hash, and user agent in `score_events.metadata` for investigations.
8. **WAF/Bot protection** and optional CAPTCHA gating for suspicious clients.
9. **Reconciliation** job: rebuild Redis ZSET nightly from DB to defend against cache corruption.

---

## 6) Consistency, Concurrency & Fault Tolerance

- Use a **DB transaction** for (event insert + score upsert).
- Update Redis **after** DB commit; if Redis fails → retry + put on a **DLQ** for out‑of‑band repair.
- **Optimistic concurrency** on `user_scores.updated_at` to detect race conditions (or `SELECT ... FOR UPDATE` inside tx).
- **Exactly‑once externally** via idempotency; **at‑least‑once internally** with Redis Pub/Sub (idempotent consumers).
- **Cold start** rebuild task: if Redis is empty, load top K from DB into ZSET.

---

## 7) Module Structure (NestJS)

```
src/
  app.module.ts
  common/
    guards/
    interceptors/
    dto/
    utils/signing.ts
  leaderboard/
    leaderboard.module.ts
    leaderboard.controller.ts        # GET /leaderboard/*
    leaderboard.service.ts           # Redis ZSET, DB fallbacks
    leaderboard.gateway.ts           # WebSocket gateway
  scores/
    scores.module.ts
    scores.controller.ts             # POST /score-events
    scores.service.ts                # tx, rule application, pub to Redis
    scores.repository.ts
    score-rules.provider.ts          # e.g., JSON rules or DB table
  infra/
    redis.provider.ts
    pg.provider.ts
    pubsub.provider.ts               # wraps Redis Pub/Sub
```

---

## 8) Example DTOs

```ts
// CreateScoreEventDto
export class CreateScoreEventDto {
  actionId: string; // uuid
  userId: string; // uuid (must match JWT sub unless service scope)
  source: "game" | "quest" | "referral";
  actionType: string; // e.g., 'win_match'
  metadata?: Record<string, unknown>;
}
```

---

## 9) Observability

- **Logs**: JSON logs with request id, user id, action id, delta, and rank changes.
- **Metrics**:
  - `score_events_applied_total{{actionType}}`
  - `leaderboard_push_latency_ms`
  - `signature_verification_failures_total`
- **Tracing**: Propagate trace ids across HTTP + WebSocket handlers.

---

## 10) Testing Plan

- **Unit**: rules, signature verification, idempotency, Redis ZSET helpers.
- **Integration**: tx across `score_events` + `user_scores`, Redis update + Pub/Sub.
- **E2E**: POST event → top10 changes → WebSocket receives `leaderboard.updated`.
- **Load**: 99p latency < 100ms for POST, < 50ms for GET top10 at 1k RPS (using cached ZSET).

---

## 11) Deployment & Config

- **ENV**:
  - `JWT_PUBLIC_KEY`
  - `ACTION_SIGNING_SECRET` (or per‑client secrets in DB)
  - `REDIS_URL`, `PG_URL`
  - `RATE_LIMIT_QPS`, `LEADERBOARD_CACHE_TTL_MS`
- **Scale**: stateless API pods behind ALB/NLB; Redis in HA mode; PostgreSQL with read replica.
- **Migrations**: `score_events` and `user_scores` tables, indexes, and constraints.

---

## 12) Future Improvements

- Sharded leaderboards (per region/game mode).
- Device attestation or proof‑of‑play for stronger anti‑cheat.
- Webhook for external overlays to show live top 10 in streams.
- GraphQL subscription façade for unified realtime APIs.

---

## 13) Sample Sequence (Happy Path)

1. Client finishes an action and calls `POST /v1/score-events` with valid `JWT`, `X-Signature`, `X-Idempotency-Key`, `X-Timestamp`, `X-Nonce`.
2. Server verifies signature and idempotency, computes `delta`, writes DB, updates Redis, and publishes a change event.
3. Realtime gateway receives Pub/Sub and broadcasts `leaderboard.updated` to all subscribers.
4. Client leaderboard updates instantly without polling.

---

**Authoring Notes**: This spec is written to be _implementation‑ready_ for a NestJS team. It intentionally keeps client details abstract while specifying secure server‑side scoring with low‑latency realtime fan‑out.
