# WildSnap — High-Level Design (HLD)

> **What is an HLD?**
> A High-Level Design document describes the **macro-architecture** of a system. It answers: *"What are the big boxes, how do they talk to each other, and how does the whole thing scale?"* It intentionally avoids code-level detail — that lives in the [LLD](file:///Users/chandresh_kerkar/.gemini/antigravity/brain/bfb5f420-e129-42b9-ad8e-8154d1f18193/WildSnap_LLD.md).

---

## 1. Product Overview

**WildSnap** is a wildlife photography mobile game — "Pokémon GO × iNaturalist × Duolingo." Players go outdoors, photograph real wild animals, and an AI identifies the species and awards points based on global rarity (IUCN Red List), photo quality, location uniqueness, and streak multipliers.

### Core Game Loop
```
Go Outside → Photograph Animal → AI Identifies Species → Score & Share → Compete on Leaderboards
```

### Key Screens (from [wildsnap-v1.html](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/wildsnap-v1.html))
| Screen | Purpose |
|--------|---------|
| 🏠 Feed | Social posts from nearby & following. Stories, Best of Today, comments |
| 🗺️ Map | GPS heatmap of nearby sightings with rare alerts |
| 📸 Snap | Camera with live AI detection, focus assist, quality tips |
| 🏆 Ranks | City / Region / Country / Global / Friends leaderboards |
| ⚡ Quests | Weekly challenges, daily missions, live events |
| 👤 Profile | Stats, streaks, collection grid, City Crowns |

---

## 2. Architecture Principles

> **Learning concept:** These are the rules-of-thumb that guide every decision in the HLD. Memorise these — interviewers love asking about them.

| Principle | What It Means | Why It Matters for WildSnap |
|-----------|--------------|----------------------------|
| **Microservices** | Each feature is its own deployable service | Camera/AI can scale independently from the social feed |
| **Stateless APIs** | API servers store zero session data in memory; sessions live in Redis | Any API server can handle any request → easy horizontal scaling |
| **Event-Driven** | Services publish events to a message bus; consumers react asynchronously | When a snap is scored, 6 different subsystems (feed, leaderboard, achievements, notifications, analytics, conservation DB) need to react. Events decouple them all |
| **CQRS** | Separate the write path (submit a snap) from the read path (browse the feed) | Reads outnumber writes 100:1. Optimise each path independently |
| **Edge Computing** | Run AI inference on-device first, then verify in the cloud | Faster UX (< 1s species hint) + reduced server GPU costs |
| **Cell-Based Architecture** | At 500K+ users, deploy independent "cells" per geo-region | A bug in the India cell doesn't take down the US cell |

---

## 3. System Architecture

### 3.1 Component Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        APP["📱 React Native App<br/>(iOS + Android)"]
    end

    subgraph "Edge / CDN"
        CDN["☁️ Cloudflare CDN<br/>(images, static assets)"]
        CF["🛡️ Cloudflare WAF<br/>(rate limiting, DDoS)"]
    end

    subgraph "API Gateway"
        GW["🚪 Kong / AWS API Gateway<br/>(auth, rate limit, routing)"]
    end

    subgraph "Platform Services (Stateless)"
        AUTH["🔐 Auth Service"]
        FEED["📰 Feed Service"]
        SNAP["📸 Snap Service"]
        LB["🏆 Leaderboard Service"]
        SOCIAL["👥 Social Service"]
        CHALLENGE["⚡ Challenge Service"]
        NOTIFY["🔔 Notification Service"]
        MAP["🗺️ Map / Sighting Service"]
    end

    subgraph "AI Pipeline"
        AIINGEST["🤖 AI Ingest Worker<br/>(species ID + photo quality)"]
        ANTICHEAT["🛡️ Anti-Cheat Worker<br/>(EXIF, GPS, liveness)"]
    end

    subgraph "Data Layer"
        PG["🐘 PostgreSQL<br/>(users, snaps, social)"]
        REDIS["⚡ Redis Cluster<br/>(sessions, leaderboards, cache)"]
        S3["📦 S3 / Cloudinary<br/>(images)"]
        KAFKA["📬 Kafka<br/>(event bus)"]
        ES["🔍 Elasticsearch<br/>(species search, feed search)"]
    end

    subgraph "External APIs"
        INAT["🌿 iNaturalist API"]
        IUCN["📋 IUCN Red List API"]
        MAPBOX["🗺️ Mapbox"]
        ONESIG["📲 OneSignal"]
    end

    APP --> CF --> GW
    APP --> CDN
    GW --> AUTH & FEED & SNAP & LB & SOCIAL & CHALLENGE & MAP
    SNAP --> KAFKA
    KAFKA --> AIINGEST & ANTICHEAT & FEED & LB & CHALLENGE & NOTIFY
    AUTH --> PG & REDIS
    FEED --> PG & REDIS & ES
    SNAP --> PG & S3
    LB --> REDIS
    MAP --> PG & MAPBOX
    AIINGEST --> INAT & IUCN
    NOTIFY --> ONESIG
```

### 3.2 Component Responsibilities

| Service | Responsibility | Scale Bottleneck |
|---------|---------------|-----------------|
| **Auth Service** | Register, login (Apple/Google SSO), JWT issuance | Low — stateless, horizontally trivial |
| **Snap Service** | Receive photo upload, extract EXIF, publish `SnapCreated` event | High — image uploads are the heaviest write path |
| **AI Ingest Worker** | Consume `SnapCreated`, call iNaturalist API, run photo quality model, compute score, publish `SnapScored` | High — GPU-bound, auto-scale on queue depth |
| **Anti-Cheat Worker** | Consume `SnapCreated`, verify GPS + EXIF + liveness. Flag or reject | Medium — CPU-bound heuristics |
| **Feed Service** | Build personalised feed (fan-out-on-write). Serve stories, comments, likes | Very High — reads dominate at 100:1 ratio |
| **Leaderboard Service** | Maintain sorted sets in Redis for city/region/country/global/friends | High — Redis sorted sets handle millions trivially |
| **Map / Sighting Service** | Geo-indexed sightings, "nearby" queries, heatmap tiles | High — PostGIS or Redis geospatial |
| **Challenge Service** | Track daily/weekly challenge progress per user | Medium |
| **Notification Service** | Push "rare sighting nearby" alerts, streak reminders | Bursty — needs queue buffering |
| **Social Service** | Friends, guilds, duels, presence | Medium |

---

## 4. Scaling Strategy — 1K to 1M+ Users

> **Learning concept:** This is the most important section for system design interviews. Scaling isn't about starting at 1M — it's about knowing which knobs to turn at each milestone.

### 4.1 Scaling Milestones

```mermaid
graph LR
    A["1K CCU<br/>Single Server"] --> B["10K CCU<br/>Multi-Container"]
    B --> C["100K CCU<br/>Microservices + Sharding"]
    C --> D["500K CCU<br/>Regional Cells"]
    D --> E["1M+ CCU<br/>Global Cell Architecture"]
```

### 4.2 Detailed Scaling Plan

#### Phase 1: 1K–10K Active Users (Day 1 – Month 6)

| Layer | Approach | Reason |
|-------|----------|--------|
| **Compute** | Single Kubernetes cluster (e.g., 3-node EKS) with all services as separate deployments | Simple to operate. HPA (Horizontal Pod Autoscaler) handles daily peaks |
| **Database** | Single PostgreSQL instance (RDS `db.r6g.xlarge`) with 1 read replica | < 10K users means < 50 writes/sec. One Postgres handles this easily |
| **Cache** | Single Redis instance (`cache.r6g.large`) | Leaderboards, sessions, rate limits all fit in ~2GB RAM |
| **Storage** | Cloudinary free/starter tier for images | < 100K images, well within free tier |
| **CDN** | Cloudflare free tier | Global edge caching of all static assets and images |
| **AI** | Call iNaturalist API directly (their open API has generous rate limits) | Avoid GPU costs entirely. API is free |
| **Search** | PostgreSQL full-text search | Avoid Elasticsearch complexity at this scale |
| **Event Bus** | Redis Pub/Sub (no Kafka yet) | Already have Redis; adding Kafka is overkill for < 1K events/sec |

**Estimated infra cost: $200–500/month**

#### Phase 2: 10K–100K Active Users (Month 6 – Month 18)

| Layer | Change | Reason |
|-------|--------|--------|
| **Compute** | Auto-scaling Kubernetes with per-service HPA. Separate node pools for API vs. AI workers | AI workers need GPU nodes; API servers need CPU nodes. Different scaling curves |
| **Database** | PostgreSQL with 3 read replicas. Connection pooling via PgBouncer. Partition `snaps` table by month | Read-heavy feed queries saturate 1 replica. Monthly partitions keep queries fast |
| **Cache** | Redis Cluster (3 shards) | Leaderboard sorted sets for 100K users across 500 cities = ~50M entries |
| **Storage** | Cloudinary paid tier with transformations for thumbnails | Auto-generate feed-sized thumbnails server-side |
| **AI** | Self-hosted TensorFlow Lite inference on GPU nodes + iNaturalist fallback | Reduce latency from 3s (API) to < 500ms (self-hosted) |
| **Event Bus** | Migrate Redis Pub/Sub → **Apache Kafka** (3 brokers) | Kafka provides persistence, replay, and consumer groups. Critical for at-least-once delivery of score events |
| **Search** | Add Elasticsearch for species search + feed search | Users need to search 10K+ species. Full-text on Postgres won't cut it |
| **Monitoring** | Datadog / Grafana + Prometheus | Need per-service metrics, error rates, and latency percentiles |

**Estimated infra cost: $2,000–5,000/month**

#### Phase 3: 100K–500K Active Users (Month 18 – Year 2)

| Layer | Change | Reason |
|-------|--------|--------|
| **Database** | Shard PostgreSQL by `user_id` (Citus or manual). Separate DB clusters for Feed (read-heavy) vs. Snap (write-heavy) | CQRS in practice: write path and read path have different data models and scaling needs |
| **Cache** | Redis Cluster (6+ shards). Separate clusters for leaderboards vs. sessions | Leaderboard reads at 100K CCU = ~50K `ZRANGEBYSCORE` commands/sec. Needs dedicated capacity |
| **Feed** | Fan-out-on-write: when a user snaps, pre-compute and cache feeds for their followers | Avoids expensive "fan-out-on-read" joins at query time. Instagram uses this pattern |
| **CDN** | Multi-region CDN with edge image optimization (Cloudflare Polish / imgproxy) | Users in India shouldn't wait for images served from US-East |
| **AI** | On-device TensorFlow Lite for instant species hint + cloud verification | 80% of identifications happen on-device. Cloud only needed for edge cases and scoring |

**Estimated infra cost: $10,000–25,000/month**

#### Phase 4: 500K–1M+ Active Users (Year 2+)

| Layer | Change | Reason |
|-------|--------|--------|
| **Cell Architecture** | Deploy independent "cells" per geo-region (India, SEA, EU, NA). Each cell has its own DB, Redis, Kafka. A global coordination layer syncs cross-region leaderboards | A failure in one cell doesn't cascade. Regional data sovereignty (GDPR for EU). Lower latency |
| **Database** | Each cell gets its own sharded PostgreSQL cluster. Global leaderboard is a separate denormalised service reading from all cells via Kafka | 1M users × 5 snaps/day = 5M writes/day. A single DB cluster can't handle this with acceptable latency |
| **AI** | Dedicated GPU cluster per region. Model served via Triton Inference Server. A/B testing new models without affecting production | AI is now a competitive moat — faster, more accurate identification = better UX |
| **Anti-Cheat** | ML-based anti-cheat (detect AI-generated images, screen captures of Google Images, zoo photos) | At scale, manual moderation is impossible. Need automated detection |

**Estimated infra cost: $50,000–150,000/month**

---

## 5. Data Flow — The Snap Journey

> **Learning concept:** A good HLD always includes at least one end-to-end data flow. This shows the interviewer you understand how the components actually work together.

```mermaid
sequenceDiagram
    participant U as 📱 User
    participant GW as 🚪 API Gateway
    participant SS as 📸 Snap Service
    participant S3 as 📦 S3
    participant K as 📬 Kafka
    participant AI as 🤖 AI Worker
    participant AC as 🛡️ Anti-Cheat
    participant FS as 📰 Feed Service
    participant LS as 🏆 Leaderboard Service
    participant NS as 🔔 Notification Service
    participant R as ⚡ Redis

    U->>GW: POST /snap (photo + GPS + EXIF)
    GW->>SS: Forward (authenticated)
    SS->>S3: Upload photo
    SS->>K: Publish "SnapCreated" event
    SS->>U: 202 Accepted (snap ID)

    par AI Pipeline
        K->>AI: Consume "SnapCreated"
        AI->>AI: Species ID (iNaturalist model)
        AI->>AI: Photo quality score
        AI->>AI: Rarity lookup (IUCN)
        AI->>AI: Compute total score
        AI->>K: Publish "SnapScored" event
    and Anti-Cheat
        K->>AC: Consume "SnapCreated"
        AC->>AC: Verify GPS, EXIF, liveness
        AC->>K: Publish "SnapVerified" or "SnapRejected"
    end

    K->>FS: Consume "SnapScored" → Add to followers' feeds
    K->>LS: Consume "SnapScored" → Update Redis sorted sets
    K->>NS: Consume "SnapScored" → Push "Your snap scored 4,750 pts!"
    LS->>R: ZADD leaderboard:bangalore user_id 4750

    U->>GW: GET /snap/:id/score (polling)
    GW->>SS: Fetch score
    SS->>U: { species: "Indian Spotted Eagle", score: 4750, rarity: "EPIC" }
```

---

## 6. Technology Decisions

| Decision | Choice | Why | Alternatives Considered |
|----------|--------|-----|------------------------|
| **Mobile Framework** | React Native + Expo | One codebase for iOS + Android. Expo gives camera, GPS, push out of the box | Flutter (also good, but RN has larger hiring pool) |
| **Primary Database** | PostgreSQL | ACID transactions for scores/payments. PostGIS for geo queries. Mature ecosystem | MongoDB (no ACID), DynamoDB (vendor lock-in) |
| **Cache / Leaderboard** | Redis | Sorted sets are purpose-built for leaderboards. Sub-ms latency | Memcached (no sorted sets) |
| **Event Bus** | Kafka | Persistent, replayable events. Consumer groups for parallel processing. Industry standard | RabbitMQ (no replay), Redis Streams (less mature) |
| **Image Storage** | Cloudinary + S3 | Cloudinary handles transformations (thumbnails, watermarks). S3 for raw originals | Only S3 (need custom transformation pipeline) |
| **Species AI** | iNaturalist API + TF Lite on-device | iNaturalist has the best open species ID model. TF Lite runs on mobile for instant hints | Google Vision API (expensive, less specific to wildlife) |
| **Maps** | Mapbox | Best-in-class mobile SDK. Heatmap layers. Offline support | Google Maps (more expensive, harder to customise) |
| **Push Notifications** | OneSignal | Free tier generous. Segment-based targeting for "rare sighting nearby" | Firebase FCM (lower-level, more work) |
| **Search** | Elasticsearch | Full-text + fuzzy search over 10K+ species names | Algolia (expensive), Postgres FTS (doesn't scale) |

---

## 7. Non-Functional Requirements

| Requirement | Target | How We Achieve It |
|-------------|--------|-------------------|
| **Latency** | < 200ms for API responses, < 3s for species identification | Redis caching, CDN, on-device AI |
| **Availability** | 99.9% uptime (< 8.7h downtime/year) | Multi-AZ deployment, health checks, circuit breakers |
| **Throughput** | 10K snap uploads/min at peak | Kafka buffering, auto-scaling AI workers |
| **Data Durability** | Zero data loss for snap scores | Kafka with replication factor 3, PostgreSQL WAL archiving |
| **Security** | No fake snaps in leaderboard | GPS + EXIF + liveness + community flagging pipeline |
| **Compliance** | GDPR for EU users | Cell architecture with EU-specific data storage |

---

## 8. Implementation Status Tracker

> **Legend:** ✅ Implemented | 🔨 Partially Built | ❌ Not Started

### Backend Infrastructure

| Component | Status | Location | Notes |
|-----------|--------|----------|-------|
| Express.js Server | ✅ | [index.ts](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/src/index.ts) | Running on port 3000 with Socket.io |
| PostgreSQL Setup | ✅ | [docker-compose.yml](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/docker-compose.yml) | Docker container with `game_db` |
| Redis Setup | ✅ | [docker-compose.yml](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/docker-compose.yml) | Docker container, port 6379 |
| Kafka Setup | ✅ | [docker-compose.yml](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/docker-compose.yml) | Docker container with Zookeeper |
| Database Schema | 🔨 | [schema.sql](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/src/schema.sql) | Only `users`, `match_history`, `match_players`. Missing: `snaps`, `species`, `sightings`, `challenges`, `guilds`, `feed_posts`, `comments`, `likes` |
| Auth (Register/Login) | ✅ | [auth.ts](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/src/auth.ts) | JWT-based. Missing: Apple/Google SSO |
| Profile Endpoint | ✅ | [profile.ts](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/src/profile.ts) | Basic `/me` endpoint |
| Matchmaking Queue | ✅ | [matchmaking.ts](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/src/matchmaking.ts) | Redis sorted set — **⚠️ This is for a generic game concept, not WildSnap-specific** |
| Matchmaker Worker | ✅ | [worker.ts](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/src/worker.ts) | Background evaluator — **⚠️ Not relevant to WildSnap** |
| UDP Game Server | ✅ | [udpServer.ts](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/src/udpServer.ts) | 60Hz tick loop — **⚠️ Not relevant to WildSnap** |

### WildSnap-Specific Features

| Feature | Status | Priority | Notes |
|---------|--------|----------|-------|
| Snap Upload API (photo + EXIF + GPS) | ❌ | **P0** | Core write path. Needs S3/Cloudinary integration |
| Species ID Pipeline (iNaturalist API) | ❌ | **P0** | Core game mechanic |
| Scoring Engine (rarity × quality × location × time × streak) | ❌ | **P0** | The formula from the concept doc |
| Anti-Cheat Pipeline (GPS, EXIF, liveness) | ❌ | **P0** | Without this, leaderboards are meaningless |
| Social Feed (posts, likes, comments, stories) | ❌ | **P1** | Fan-out-on-write architecture |
| Leaderboard Service (city/region/country/global) | ❌ | **P1** | Redis sorted sets per scope |
| Sighting Map (geo-indexed, "nearby" queries) | ❌ | **P1** | PostGIS or Redis geospatial |
| Challenge/Quest System (daily, weekly, events) | ❌ | **P2** | Retention engine |
| Collection / Field Guide (Pokédex) | ❌ | **P2** | 10K+ species catalog |
| Guild System | ❌ | **P3** | Group mechanics |
| Snap Card Generation (shareable image) | ❌ | **P2** | Canvas API / Sharp |
| Push Notifications ("rare sighting nearby") | ❌ | **P2** | OneSignal integration |
| Streak Tracking | ❌ | **P1** | Daily streak multiplier logic |
| City Crown System | ❌ | **P2** | First-in-city permanent badge |
| WildSnap Wrapped (annual report) | ❌ | **P3** | End-of-year viral feature |
| Friend Duels | ❌ | **P3** | 7-day snap-off |
| Monetisation (WildSnap Pro, Card Skins) | ❌ | **P3** | Stripe/IAP integration |

### Frontend

| Feature | Status | Notes |
|---------|--------|-------|
| Game Concept Doc | ✅ | [wildsnap-game-concept.html](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/wildsnap-game-concept.html) — Beautiful design doc |
| Interactive Prototype (6 screens) | ✅ | [wildsnap-v1.html](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/wildsnap-v1.html) — Feed, Map, Snap, Ranks, Quests, Profile |
| React Native App | ❌ | Need to initialise Expo project |

---

## 9. Key Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| iNaturalist API rate limits at scale | Core game mechanic breaks | Self-host TensorFlow model from iNaturalist's open-source weights |
| Fake snaps flooding leaderboards | Destroys competitive integrity | Multi-layer anti-cheat: GPS + EXIF + liveness + community flagging |
| High cloud GPU costs for AI inference | Unsustainable at scale | On-device TF Lite for 80% of identifications; cloud only for verification |
| Cold start latency for Kafka consumers | Delayed score delivery | Pre-warm consumers, use Redis for real-time WebSocket push + Kafka for persistence |
| Regional data privacy (GDPR) | Legal liability | Cell-based architecture with EU-specific data residency |

---

*This HLD should be read alongside the [Low-Level Design (LLD)](file:///Users/chandresh_kerkar/.gemini/antigravity/brain/bfb5f420-e129-42b9-ad8e-8154d1f18193/WildSnap_LLD.md) which covers database schemas, API contracts, algorithm details, and code-level implementation plans.*
