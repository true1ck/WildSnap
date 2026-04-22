# WildSnap — Low-Level Design (LLD)

> **What is an LLD?** While the [HLD](file:///Users/chandresh_kerkar/.gemini/antigravity/brain/bfb5f420-e129-42b9-ad8e-8154d1f18193/WildSnap_HLD.md) describes the big boxes, the LLD zooms into each box and defines: database schemas, API contracts, algorithms, data structures, and error handling.

---

## 1. Database Schema (PostgreSQL)

### Currently Implemented ([schema.sql](file:///Users/chandresh_kerkar/Documents/PandaPath/Game/src/schema.sql))
- `users` — basic auth fields + MMR
- `match_history`, `match_players` — **not WildSnap-relevant** (leftover from generic game scaffold)

### Required WildSnap Schema

```sql
-- Core user table (extends existing)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100),
    password_hash VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    total_xp INTEGER DEFAULT 0,
    rank VARCHAR(20) DEFAULT 'naturalist', -- naturalist/scout/ranger/apex
    streak_days INTEGER DEFAULT 0,
    streak_last_date DATE,
    is_pro BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Species catalog (pre-seeded from IUCN)
CREATE TABLE species (
    id SERIAL PRIMARY KEY,
    common_name VARCHAR(200) NOT NULL,
    scientific_name VARCHAR(200),
    iucn_status VARCHAR(20), -- LC/NT/VU/EN/CR/EW/EX
    rarity_tier VARCHAR(20), -- common/uncommon/rare/epic/legendary/mythic
    base_points INTEGER NOT NULL,
    taxonomy_class VARCHAR(50), -- Mammalia/Aves/Reptilia/etc
    image_url TEXT
);
CREATE INDEX idx_species_rarity ON species(rarity_tier);

-- The core table: every photo submission
CREATE TABLE snaps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) NOT NULL,
    species_id INTEGER REFERENCES species(id),
    photo_url TEXT NOT NULL,
    thumbnail_url TEXT,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    gps_accuracy FLOAT,
    exif_timestamp TIMESTAMPTZ,
    photo_quality_score FLOAT, -- 0.0 to 10.0
    base_score INTEGER,
    bonus_location INTEGER DEFAULT 0,
    bonus_time INTEGER DEFAULT 0,
    bonus_streak FLOAT DEFAULT 1.0,
    total_score INTEGER,
    is_first_in_city BOOLEAN DEFAULT FALSE,
    is_first_in_country BOOLEAN DEFAULT FALSE,
    verification_status VARCHAR(20) DEFAULT 'pending', -- pending/verified/rejected/flagged
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_snaps_user ON snaps(user_id, created_at DESC);
CREATE INDEX idx_snaps_geo ON snaps USING GIST (
    ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
);

-- Social feed
CREATE TABLE feed_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    snap_id UUID REFERENCES snaps(id) NOT NULL,
    user_id UUID REFERENCES users(id) NOT NULL,
    likes_count INTEGER DEFAULT 0,
    fires_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID REFERENCES feed_posts(id) NOT NULL,
    user_id UUID REFERENCES users(id) NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE reactions (
    post_id UUID REFERENCES feed_posts(id),
    user_id UUID REFERENCES users(id),
    type VARCHAR(10) NOT NULL, -- 'like' or 'fire'
    PRIMARY KEY (post_id, user_id, type)
);

-- Challenges
CREATE TABLE challenges (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(20) NOT NULL, -- daily/weekly/event
    target_count INTEGER DEFAULT 1,
    target_filter JSONB, -- e.g. {"taxonomy_class":"Aves","rarity_tier":"epic"}
    reward_xp INTEGER,
    starts_at TIMESTAMPTZ,
    ends_at TIMESTAMPTZ
);

CREATE TABLE user_challenges (
    user_id UUID REFERENCES users(id),
    challenge_id INTEGER REFERENCES challenges(id),
    progress INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (user_id, challenge_id)
);

-- Sightings (denormalized for map queries)
CREATE TABLE sightings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    species_id INTEGER REFERENCES species(id),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    spotted_at TIMESTAMPTZ DEFAULT NOW(),
    city VARCHAR(100),
    region VARCHAR(100),
    country VARCHAR(100)
);
CREATE INDEX idx_sightings_geo ON sightings USING GIST (
    ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
);

-- User collections (Pokédex)
CREATE TABLE user_species (
    user_id UUID REFERENCES users(id),
    species_id INTEGER REFERENCES species(id),
    first_snap_id UUID REFERENCES snaps(id),
    best_score INTEGER,
    snap_count INTEGER DEFAULT 1,
    PRIMARY KEY (user_id, species_id)
);
```

---

## 2. Core API Contracts

### 2.1 Snap Submission (P0)
```
POST /api/snaps
Authorization: Bearer <JWT>
Content-Type: multipart/form-data

Body:
  photo: <file>
  latitude: 12.9716
  longitude: 77.5946
  exif_timestamp: "2025-04-22T07:30:00Z"
  gps_accuracy: 5.2

Response 202:
{
  "snap_id": "uuid",
  "status": "processing",
  "estimated_time_ms": 2000
}
```

### 2.2 Score Retrieval (polling or WebSocket)
```
GET /api/snaps/:id/score

Response 200:
{
  "species": { "common_name": "Indian Spotted Eagle", "scientific_name": "Clanga hastata", "rarity": "epic" },
  "score": {
    "base": 3000, "photo_quality": 700,
    "location_bonus": 500, "time_bonus": 300,
    "streak_multiplier": 1.4, "total": 4750
  },
  "achievements": ["first_in_city"],
  "share_card_url": "https://cdn.wildsnap.app/cards/uuid.png"
}
```

### 2.3 Feed
```
GET /api/feed?filter=nearby&lat=12.97&lng=77.59&page=1
GET /api/feed?filter=following&page=1
GET /api/feed?filter=trending&page=1
```

### 2.4 Leaderboard
```
GET /api/leaderboard?scope=city&city=bangalore&period=alltime&page=1
GET /api/leaderboard?scope=global&period=weekly&page=1
```

### 2.5 Map / Sightings
```
GET /api/sightings/nearby?lat=12.97&lng=77.59&radius_km=5
GET /api/sightings/heatmap?bounds=12.9,77.5,13.0,77.7&zoom=14
```

---

## 3. Scoring Algorithm

```typescript
function computeScore(snap: Snap, species: Species, user: User): ScoreBreakdown {
  // 1. Base rarity score (from IUCN + species table)
  const base = species.base_points;
  // common=10-50, uncommon=100-300, rare=500-1200,
  // epic=2000-5000, legendary=8000-20000, mythic=50000+

  // 2. Photo quality multiplier (AI-scored 0-10, mapped to 1.0-2.0x)
  const qualityMultiplier = 1.0 + (snap.photo_quality_score / 10);

  // 3. Location bonus
  let locationBonus = 0;
  if (snap.is_first_in_city) locationBonus += 500;
  if (snap.is_first_in_country) locationBonus += 2000;

  // 4. Time-of-day bonus
  const hour = new Date(snap.exif_timestamp).getHours();
  let timeMultiplier = 1.0;
  if (hour >= 5 && hour <= 7) timeMultiplier = 1.3;   // golden hour AM
  if (hour >= 17 && hour <= 19) timeMultiplier = 1.3;  // golden hour PM
  if (hour >= 22 || hour <= 4) timeMultiplier = 1.2;   // nocturnal

  // 5. Streak multiplier (capped at 3.0x)
  const streakMultiplier = Math.min(1.0 + (user.streak_days * 0.1), 3.0);

  const total = Math.round(
    (base * qualityMultiplier + locationBonus) * timeMultiplier * streakMultiplier
  );

  return { base, qualityMultiplier, locationBonus, timeMultiplier, streakMultiplier, total };
}
```

---

## 4. Anti-Cheat Pipeline

```mermaid
flowchart TD
    A["📸 Snap Received"] --> B{"EXIF present?"}
    B -- No --> REJECT["❌ Reject: No metadata"]
    B -- Yes --> C{"GPS matches<br/>EXIF location?"}
    C -- No --> REJECT2["❌ Reject: Location mismatch"]
    C -- Yes --> D{"Timestamp within<br/>last 5 minutes?"}
    D -- No --> FLAG["⚠️ Flag for review"]
    D -- Yes --> E{"Image reverse<br/>search check"}
    E -- Found online --> REJECT3["❌ Reject: Duplicate image"]
    E -- Clean --> F{"Zoo/captive<br/>detection ML"}
    F -- Zoo detected --> REJECT4["❌ Reject: Captive animal"]
    F -- Wild --> G["✅ Verified"]
```

**Checks in order (fast → slow):**
1. **EXIF metadata presence** — instant, CPU
2. **GPS ↔ EXIF location cross-check** — instant, CPU
3. **Timestamp freshness** — instant, CPU
4. **Perceptual hash dedup** — ~50ms, checks against existing snap hashes
5. **Zoo/captive detection** — ~500ms, ML model classifying background
6. **Community flagging** — async, high-score snaps surfaced for peer review

---

## 5. Redis Data Structures

```
# Leaderboards (Redis Sorted Sets)
ZADD leaderboard:global:alltime <score> <user_id>
ZADD leaderboard:city:bangalore:weekly <score> <user_id>
ZADD leaderboard:friends:<user_id>:alltime <score> <friend_id>

# User sessions
SET session:<jwt_id> <user_json> EX 86400

# Streak cache
HSET streak:<user_id> days 14 last_date "2025-04-22"

# Nearby sightings (Redis Geospatial)
GEOADD sightings:recent <lng> <lat> <sighting_id>
GEORADIUS sightings:recent <lng> <lat> 5 km COUNT 20
```

---

## 6. Phased Implementation Plan

### Phase 1 — Core Snap Pipeline (Week 1-2) `P0`

| Task | File to Create/Modify | Status |
|------|----------------------|--------|
| Rewrite `schema.sql` with WildSnap tables | `src/schema.sql` | ❌ |
| Snap upload endpoint with S3/Cloudinary | `src/routes/snaps.ts` | ❌ |
| Species seeding script (IUCN data) | `src/seed/species.ts` | ❌ |
| iNaturalist API integration | `src/services/speciesId.ts` | ❌ |
| Scoring engine | `src/services/scoring.ts` | ❌ |
| Anti-cheat (EXIF + GPS checks) | `src/services/antiCheat.ts` | ❌ |

### Phase 2 — Social & Leaderboard (Week 3-4) `P1`

| Task | File | Status |
|------|------|--------|
| Feed service (fan-out-on-write) | `src/routes/feed.ts` | ❌ |
| Comments & reactions | `src/routes/social.ts` | ❌ |
| Leaderboard service (Redis sorted sets) | `src/routes/leaderboard.ts` | ❌ |
| Streak tracking logic | `src/services/streak.ts` | ❌ |
| Sighting map (PostGIS queries) | `src/routes/sightings.ts` | ❌ |
| WebSocket real-time score push | Update `src/index.ts` | 🔨 |

### Phase 3 — Gamification (Week 5-6) `P2`

| Task | File | Status |
|------|------|--------|
| Challenge/quest CRUD | `src/routes/challenges.ts` | ❌ |
| Challenge progress tracking | `src/services/challengeTracker.ts` | ❌ |
| Snap card image generation | `src/services/cardGenerator.ts` | ❌ |
| Push notifications (OneSignal) | `src/services/notifications.ts` | ❌ |
| Collection / Pokédex endpoint | `src/routes/collection.ts` | ❌ |
| City Crown logic | `src/services/cityCrown.ts` | ❌ |

### Phase 4 — Mobile App (Week 7-10) `P1`

| Task | Status |
|------|--------|
| Init React Native + Expo project | ❌ |
| Camera screen with TF Lite species hint | ❌ |
| Feed screen (matches prototype) | ❌ |
| Map screen with Mapbox | ❌ |
| Leaderboard screen | ❌ |
| Challenges screen | ❌ |
| Profile screen | ❌ |
| Score reveal animation | ❌ |

### Phase 5 — Scale & Polish (Week 11+) `P2-P3`

| Task | Status |
|------|--------|
| Kafka event bus migration | ❌ |
| Elasticsearch for species search | ❌ |
| Guild system | ❌ |
| Friend duels | ❌ |
| WildSnap Pro (Stripe/IAP) | ❌ |
| WildSnap Wrapped | ❌ |

---

## 7. What to Tell an LLM to Implement Next

> Copy-paste this to any LLM (Claude, GPT, Gemini) as a starting prompt:

```
I'm building WildSnap — a wildlife photography game (Pokémon GO × iNaturalist).

The project is at /Users/chandresh_kerkar/Documents/PandaPath/Game/
Tech stack: Node.js + TypeScript + Express + PostgreSQL + Redis + Kafka

ALREADY BUILT:
- Express server with Socket.io (src/index.ts)
- JWT auth with register/login (src/auth.ts)
- Profile endpoint (src/profile.ts)
- Docker Compose for Postgres, Redis, Kafka
- Interactive HTML prototype with all 6 screens (wildsnap-v1.html)

NEXT TASK (Phase 1 - Core Snap Pipeline):
1. Rewrite src/schema.sql with the WildSnap-specific tables (users, species, snaps, sightings, feed_posts, comments, reactions, challenges, user_challenges, user_species)
2. Create src/routes/snaps.ts — POST /api/snaps endpoint that accepts multipart photo upload, saves to local disk (or Cloudinary), extracts EXIF, and publishes a SnapCreated event
3. Create src/services/scoring.ts — the scoring algorithm: base_rarity × photo_quality × location_bonus × time_bonus × streak_multiplier
4. Create src/services/speciesId.ts — integration with iNaturalist API to identify species from a photo
5. Create src/services/antiCheat.ts — verify GPS coordinates match EXIF, timestamp is recent, image is not a duplicate

Remove the matchmaking.ts, worker.ts, and udpServer.ts files as they are not relevant to WildSnap.
```

---

*Read the [HLD](file:///Users/chandresh_kerkar/.gemini/antigravity/brain/bfb5f420-e129-42b9-ad8e-8154d1f18193/WildSnap_HLD.md) for the macro-architecture, scaling strategy, and technology decisions.*
