# Problem 6: Realtime Leaderboard - Architecture Diagrams

## 1. Score Update Flow (Main Sequence)

```mermaid
sequenceDiagram
    participant User as User Client
    participant LB as Load Balancer
    participant API as API Gateway (NestJS)
    participant Auth as JWT Validator
    participant Score as Scores Module
    participant Rule as Score Rules Engine
    participant Redis as Redis (ZSET + Pub/Sub)
    participant DB as PostgreSQL
    participant WS as WebSocket Gateway
    participant Clients as Connected Clients

    User->>LB: POST /v1/score-events
    Note over User,LB: Headers: JWT, HMAC, Idempotency-Key, Timestamp, Nonce<br/>Body: {actionId, userId, source, actionType, metadata}

    LB->>API: Route to API Gateway
    API->>Auth: validateJWT(token)
    Auth-->>API: {valid: true, userId: "user-123"}

    API->>Score: processScoreEvent(eventData)

    Note over Score: Security Validation Layer
    Score->>Score: verifyHMACSignature(signature, payload)
    Score->>Score: checkIdempotency(actionId)
    Score->>Score: validateTimestamp(timestamp, nonce)

    alt Security Validation Failed
        Score-->>API: {error: "Invalid signature/replay/quota"}
        API-->>User: 403 Forbidden
    else Security Validation Passed
        Score->>Rule: computeDelta(actionType, metadata)
        Rule-->>Score: {delta: 50, valid: true}

        Note over Score: Database Transaction
        Score->>DB: BEGIN TRANSACTION
        Score->>DB: INSERT score_events (id, userId, delta, signature)
        Score->>DB: UPSERT user_scores (userId, newScore)
        Score->>DB: COMMIT TRANSACTION

        Note over Score: Redis Update
        Score->>Redis: ZADD leaderboard:global newScore userId
        Score->>Redis: ZREVRANGE leaderboard:global 0 9 WITHSCORES
        Redis-->>Score: Updated top 10 list

        Score->>Redis: PUBLISH leaderboard:events {userId, newScore, rank}

        par Broadcast to Realtime Gateway
            Redis->>WS: Pub/Sub Event
            WS->>WS: detectLeaderboardChanges(oldTop10, newTop10)

            alt Top 10 Rankings Changed
                WS->>Clients: WebSocket: leaderboard.updated
                Note over WS,Clients: Event Data:<br/>{"type":"leaderboard.updated",<br/>"items":[...],<br/>"version":42}
            end
        end

        Score-->>API: {success: true, newScore, newRank, appliedDelta}
        API-->>User: 200 OK {userId, newScore, appliedDelta, leaderboardRank, updatedAt}
    end
```

## 2. Anti-Abuse & Security Validation Flow

```mermaid
flowchart TD
    A[Score Update Request] --> B[Load Balancer]
    B --> C[API Gateway]

    C --> D[JWT Validator:<br/>Validate Token]
    D -->|Invalid/Expired| E[Return 401 Unauthorized]
    D -->|Valid| F[Extract User ID from JWT]

    F --> G[HMAC Signature Validator]
    G -->|Invalid Signature| H[Return 403 Forbidden]
    G -->|Valid| I[Timestamp & Nonce Validator]

    I -->|Replay Attack| J[Return 403 Replay Detected]
    I -->|Timestamp Skew > 2min| K[Return 403 Timestamp Invalid]
    I -->|Valid| L[Idempotency Check]

    L -->|Duplicate Action ID| M[Return 409 Conflict<br/>+ Previous Result]
    L -->|New Action| N[Rate Limiting Check]

    N -->|Rate Limit Exceeded| O[Return 429 Too Many Requests]
    N -->|Within Limits| P[Score Rules Engine]

    P -->|Invalid Action Type| Q[Return 422 Unprocessable]
    P -->|Quota Exceeded| R[Return 403 Quota Exceeded]
    P -->|Valid| S[Anomaly Detection]

    S -->|Suspicious Pattern| T[Log Anomaly Event<br/>+ Flag for Review]
    S -->|Normal Pattern| U[Proceed with Update]
    T --> V{Allow or Block?<br/>Based on severity}
    V -->|Block| W[Return 403 Suspicious Activity]
    V -->|Allow with Warning| U

    U --> X[Database Transaction]
    X --> Y[Redis ZSET Update]
    Y --> Z[Pub/Sub Broadcast]
    Z --> AA[Return Success Response]

    style D fill:#e1f5fe
    style G fill:#fff3e0
    style I fill:#fff3e0
    style L fill:#f3e5f5
    style N fill:#e8f5e8
    style P fill:#fff8e1
    style S fill:#fce4ec
```

## 3. WebSocket Connection & Real-time Updates

```mermaid
sequenceDiagram
    participant Client as Web Client
    participant LB as Load Balancer
    participant API as API Gateway
    participant Auth as JWT Validator
    participant WS as WebSocket Gateway
    participant Redis as Redis (Pub/Sub + ZSET)
    participant Score as Scores Module

    Note over Client,API: WebSocket Connection Establishment

    Client->>LB: WebSocket Upgrade Request
    Note over Client,LB: Headers:<br/>Authorization: Bearer [token]<br/>Upgrade: websocket<br/>Connection: Upgrade

    LB->>API: Route to API Gateway
    API->>Auth: validateToken(token)

    alt Valid Token
        Auth-->>API: {userId: "user-123", valid: true}
        API->>WS: createWebSocketConnection(clientId, userId)

        WS->>Redis: SADD websocket:clients:active clientId
        WS->>Redis: SETEX websocket:client:clientId 3600 metadata

        WS-->>API: connection_established
        API->>Client: HTTP 101 Switching Protocols
        Note over API,Client: WebSocket Connection Established

        WS->>Redis: ZREVRANGE leaderboard:global 0 9 WITHSCORES
        Redis-->>WS: Current top 10 data

        WS->>Client: leaderboard:top10:subscribe
        Note over WS,Client: Initial leaderboard data:<br/>{"type":"leaderboard_full",<br/>"items":[...],<br/>"version":1}

        loop Real-time Updates
            Note over Score,WS: Score Update Triggers Broadcast
            Score->>Redis: PUBLISH leaderboard:events {userId, newScore, rank}
            Redis->>WS: Pub/Sub Event Received

            WS->>WS: detectLeaderboardChanges(oldTop10, newTop10)

            alt Top 10 Rankings Changed
                WS->>Client: leaderboard.updated
                Note over WS,Client: Event Data:<br/>{"type":"leaderboard.updated",<br/>"items":[...],<br/>"version":42}
            end

            WS->>Client: heartbeat
            Note over WS,Client: Keep-alive every 30s:<br/>{"type":"heartbeat","timestamp":"..."}
        end

    else Invalid Token
        Auth-->>API: {valid: false, error: "Invalid token"}
        API->>Client: HTTP 401 Unauthorized
    end

    Note over Client,Redis: Connection stays active for real-time updates
```

## 4. System Architecture Overview

```mermaid
graph TB
    subgraph "Client Layer"
        Web[Web Client]
        Mobile[Mobile App]
        API_Client[API Client]
    end

    subgraph "Load Balancing"
        LB[Load Balancer<br/>ALB/NLB]
    end

    subgraph "API Gateway Layer"
        API[API Gateway<br/>NestJS]
        Auth[Auth Service<br/>JWT Validator]
    end

    subgraph "Business Logic Layer"
        Score[Scores Module<br/>NestJS]
        Rule[Score Rules Engine]
        WS[WebSocket Gateway<br/>NestJS]
    end

    subgraph "Data Layer"
        Redis[(Redis<br/>ZSET + Pub/Sub + Cache)]
        DB[(PostgreSQL<br/>Source of Truth)]
    end

    subgraph "Security & Monitoring"
        WAF[WAF/Bot Protection]
        Monitor[Observability<br/>Logs + Metrics + Tracing]
    end

    Web --> LB
    Mobile --> LB
    API_Client --> LB

    LB --> WAF
    WAF --> API

    API --> Auth
    API --> Score
    API --> WS

    Score --> Rule
    Score --> Redis
    Score --> DB

    WS --> Redis

    Redis --> WS
    Redis --> Score

    DB --> Score

    API --> Monitor
    Score --> Monitor
    WS --> Monitor

    style Web fill:#e3f2fd
    style Mobile fill:#e3f2fd
    style API_Client fill:#e3f2fd
    style LB fill:#fff3e0
    style API fill:#e8f5e8
    style Auth fill:#fff8e1
    style Score fill:#f3e5f5
    style Rule fill:#f3e5f5
    style WS fill:#f3e5f5
    style Redis fill:#ffebee
    style DB fill:#ffebee
    style WAF fill:#fce4ec
    style Monitor fill:#f1f8e9
```

## 5. Data Flow & Caching Strategy

```mermaid
flowchart LR
    subgraph "Request Flow"
        A[Client Request] --> B[API Gateway]
        B --> C[Auth Validation]
        C --> D[Scores Module]
    end

    subgraph "Data Processing"
        D --> E[Score Rules Engine]
        E --> F[Database Transaction]
        F --> G[Redis ZSET Update]
    end

    subgraph "Caching Layers"
        G --> H[Leaderboard Cache<br/>TTL: 2-5s]
        H --> I[Top 10 Cache<br/>TTL: 1-2s]
    end

    subgraph "Real-time Broadcasting"
        G --> J[Redis Pub/Sub]
        J --> K[WebSocket Gateway]
        K --> L[Connected Clients]
    end

    subgraph "Fallback Strategy"
        M[Cache Miss] --> N[Database Query]
        N --> O[Rebuild Cache]
        O --> P[Return Data]
    end

    I --> M

    style A fill:#e3f2fd
    style B fill:#fff3e0
    style C fill:#fff8e1
    style D fill:#f3e5f5
    style E fill:#f3e5f5
    style F fill:#ffebee
    style G fill:#ffebee
    style H fill:#e8f5e8
    style I fill:#e8f5e8
    style J fill:#ffebee
    style K fill:#f3e5f5
    style L fill:#e3f2fd
```

## 6. Security & Anti-Abuse Measures

```mermaid
flowchart TD
    A[Incoming Request] --> B[WAF/Bot Protection]
    B --> C[Rate Limiting<br/>Per User/IP/Action]
    C --> D[JWT Validation]
    D --> E[HMAC Signature Verification]
    E --> F[Timestamp & Nonce Check]
    F --> G[Idempotency Validation]
    G --> H[Score Rules Validation]
    H --> I[Anomaly Detection]
    I --> J[Quota Enforcement]
    J --> K[Audit Logging]
    K --> L[Process Request]

    B -->|Block| M[Return 403 Forbidden]
    C -->|Exceeded| N[Return 429 Rate Limited]
    D -->|Invalid| O[Return 401 Unauthorized]
    E -->|Invalid| P[Return 403 Bad Signature]
    F -->|Replay| Q[Return 403 Replay Attack]
    G -->|Duplicate| R[Return 409 Conflict]
    H -->|Invalid| S[Return 422 Unprocessable]
    I -->|Suspicious| T[Flag for Review]
    J -->|Exceeded| U[Return 403 Quota Exceeded]

    style B fill:#fce4ec
    style C fill:#fff8e1
    style D fill:#e1f5fe
    style E fill:#fff3e0
    style F fill:#fff3e0
    style G fill:#f3e5f5
    style H fill:#e8f5e8
    style I fill:#fce4ec
    style J fill:#e8f5e8
    style K fill:#f1f8e9
```

## 7. Error Handling & Recovery

```mermaid
flowchart TD
    A[Request Processing] --> B{Database Available?}
    B -->|Yes| C[Process in DB Transaction]
    B -->|No| D[Return 503 Service Unavailable]

    C --> E{Redis Available?}
    E -->|Yes| F[Update Redis ZSET]
    E -->|No| G[Queue for Retry]

    F --> H{WebSocket Gateway Available?}
    H -->|Yes| I[Broadcast Update]
    H -->|No| J[Log for Manual Recovery]

    I --> K[Return Success]
    J --> K
    G --> L[Retry Queue Processing]
    L --> M{Retry Successful?}
    M -->|Yes| N[Process Queued Updates]
    M -->|No| O[Move to Dead Letter Queue]

    O --> P[Manual Intervention Required]

    style B fill:#fff3e0
    style E fill:#fff3e0
    style H fill:#fff3e0
    style G fill:#ffebee
    style L fill:#fff8e1
    style O fill:#fce4ec
    style P fill:#fce4ec
```

---

**Key Features Demonstrated:**

- **Security**: JWT + HMAC + Idempotency + Rate Limiting
- **Performance**: Redis ZSET + Caching + Pub/Sub
- **Reliability**: Database Transactions + Retry Queues + Fallbacks
- **Real-time**: WebSocket + SSE + Event Broadcasting
- **Scalability**: Stateless Services + Load Balancing + Horizontal Scaling
