# 🌿 WildSnap

> **Pokémon GO × iNaturalist × Duolingo**
> A real-world wildlife photography game built for scale.

WildSnap is a mobile-first game where players explore the real world to photograph wild animals. Using AI-powered species identification and real-time geospatial data, WildSnap turns nature walks into a competitive, social, and educational experience.

---

## 🚀 Features

- **📸 Smart Snap Engine**: Real-time AI species identification (via iNaturalist API) and photo quality scoring.
- **🛡️ Anti-Cheat Pipeline**: Validates GPS, EXIF metadata, and timestamp freshness to ensure every snap is real and wild.
- **🗺️ Live Sighting Map**: Heatmaps of nearby wildlife sightings with "Rare Sighting" alerts.
- **🏆 Competitive Ranks**: City, Country, and Global leaderboards powered by Redis.
- **🔥 Streak System**: Rewards consistent exploration with score multipliers.
- **👥 Social Feed**: Share your discoveries, like, comment, and follow fellow naturalists.
- **👑 City Crowns**: Permanent badges for being the first to photograph a species in your city.

---

## 🛠️ Tech Stack

### **Backend**
- **Runtime**: Node.js + TypeScript
- **API**: Express.js + Socket.io (Real-time updates)
- **Primary DB**: PostgreSQL (Users, Snaps, Social)
- **Cache/Leaderboards**: Redis (Sorted Sets, Geospatial indexing)
- **Message Bus**: Apache Kafka (Event-driven scaling)
- **Infrastructure**: Docker Compose

### **Frontend (Mobile)**
- **Framework**: React Native + Expo
- **Maps**: Mapbox
- **AI**: TensorFlow Lite (On-device hints)

---

## 📐 Architecture

Detailed design documents are available in the repository:
- 📑 [High-Level Design (HLD)](./doc/WildSnap_HLD.md) - Scalability strategy from 1K to 1M+ users.
- 📑 [Low-Level Design (LLD)](./doc/WildSnap_LLD.md) - Database schemas, API contracts, and scoring algorithms.

---

## 🏗️ Getting Started

### **Prerequisites**
- Node.js (v18+)
- Docker & Docker Compose
- PostgreSQL & Redis (local or via Docker)

### **Setup**
1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd WildSnap
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Variables**
   Create a `.env` file based on the environment needs:
   ```env
   PORT=3000
   DATABASE_URL=postgres://user:pass@localhost:5432/wildsnap
   REDIS_URL=redis://localhost:6379
   JWT_SECRET=your-secret-key
   ```

4. **Initialize Database**
   ```bash
   psql -d wildsnap -f src/schema.sql
   ```

5. **Run the Server**
   ```bash
   npm run dev
   ```

---

## 🗺️ Roadmap

- [x] **Phase 1**: Core Snap Pipeline (Anti-cheat, Scoring, Species ID)
- [ ] **Phase 2**: Social Feed & Global Leaderboards
- [ ] **Phase 3**: Gamification (Quests, Challenges)
- [ ] **Phase 4**: Mobile Client Development
- [ ] **Phase 5**: Global Cell-Based Scaling

---

## 📜 License
MIT License. Built with ❤️ for the wildlife conservation community.
