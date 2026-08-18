# TECHREEL AI — Architecture

> AI-powered recommendation system that infers broad technology interests from short-form content interactions and recommends high-quality, educational tech Reels.

---

## 1. System Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          FRONTEND (React + Vite)                        │
│  Auth UI · Feed · Profile · Analytics Dashboard · Recommendation Cards  │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │  HTTPS + Bearer Token (Firebase JWT)
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        API GATEWAY (FastAPI)                             │
│  Auth Middleware · RBAC · Rate Limiter · Request Validation · CORS       │
├─────────────────────────────────────────────────────────────────────────┤
│                          SERVICE LAYER                                   │
│  ┌──────────┐ ┌──────────┐ ┌─────────────┐ ┌────────────────────────┐  │
│  │ User     │ │ Reel     │ │ Interaction │ │ Recommendation         │  │
│  │ Service  │ │ Service  │ │ Service     │ │ Orchestrator           │  │
│  └──────────┘ └──────────┘ └─────────────┘ │  ┌─────────────────┐   │  │
│                                             │  │ Content         │   │  │
│  ┌──────────┐ ┌──────────┐ ┌─────────────┐ │  │ Understanding   │   │  │
│  │ Auth     │ │ Audit    │ │ Analytics   │ │  ├─────────────────┤   │  │
│  │ Service  │ │ Logger   │ │ Service     │ │  │ Interest        │   │  │
│  └──────────┘ └──────────┘ └─────────────┘ │  │ Inference       │   │  │
│                                             │  ├─────────────────┤   │  │
│                                             │  │ Candidate       │   │  │
│                                             │  │ Generation      │   │  │
│                                             │  ├─────────────────┤   │  │
│                                             │  │ Recommendation  │   │  │
│                                             │  │ Ranking         │   │  │
│                                             │  ├─────────────────┤   │  │
│                                             │  │ Hype / Quality  │   │  │
│                                             │  │ Detection       │   │  │
│                                             │  ├─────────────────┤   │  │
│                                             │  │ Explanation     │   │  │
│                                             │  │ Engine          │   │  │
│                                             │  └─────────────────┘   │  │
│                                             └────────────────────────┘  │
├─────────────────────────────────────────────────────────────────────────┤
│                          DATA LAYER                                      │
│  ┌─────────────────────────┐  ┌──────────────────────────────────────┐  │
│  │ PostgreSQL              │  │ pgvector                             │  │
│  │ Users · Reels · Logs    │  │ Reel Embeddings · Interest Vectors   │  │
│  └─────────────────────────┘  └──────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Module Catalog

### 2.1 Authentication Module

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Verify Firebase JWT tokens, extract claims, manage sessions |
| **Dependencies**   | Firebase Admin SDK |
| **Boundaries**     | Stateless — all state lives in Firebase; backend only verifies |

### 2.2 Authorization Module

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Role-based access control (RBAC): `student`, `admin`, `demo` |
| **Dependencies**   | Authentication Module |
| **Boundaries**     | Enforced via FastAPI dependency injection on every route |

### 2.3 User Profile Service

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | CRUD for user profiles, preference management, interest history |
| **Dependencies**   | Auth, PostgreSQL |
| **Boundaries**     | Users can only access their own profile (enforced by Auth + RBAC) |

### 2.4 Reel Service

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | CRUD for Reel metadata (title, description, tags, source URL, category, difficulty) |
| **Dependencies**   | PostgreSQL, Content Understanding (for embedding on ingest) |
| **Boundaries**     | Admin-only write; authenticated read |

### 2.5 Interaction Service

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Record and query user interactions (view, like, skip, watch_time, share) |
| **Dependencies**   | User Profile, Reel Service, PostgreSQL |
| **Boundaries**     | Write-heavy; uses async bulk inserts |

### 2.6 Content Understanding Module

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Generate semantic embeddings for Reel content using Sentence Transformers. Map text (title + description + tags) to a 384-dim vector. |
| **Dependencies**   | Sentence Transformers (`all-MiniLM-L6-v2`), pgvector |
| **Key Design**     | Embeddings are generated at Reel ingest time and stored in pgvector. This is NOT keyword extraction — it captures semantic meaning. |

### 2.7 Interest Inference Module

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Aggregate a user's interaction embeddings into a weighted interest profile. Cluster interactions to detect broad interest areas (e.g., "Software Engineering" not just "Java"). |
| **Dependencies**   | Content Understanding, Interaction Service, scikit-learn |
| **Algorithm**      | 1. Fetch recent interaction embeddings. 2. Weight by interaction type (like > view > skip). 3. Compute weighted centroid per interest cluster (KMeans/DBSCAN). 4. Map clusters to taxonomy labels via nearest-neighbor to taxonomy embeddings. |
| **Key Design**     | This is the core differentiator — it performs **semantic interest inference**, not keyword matching. |

### 2.8 Candidate Generation Module

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Retrieve top-N candidate Reels via vector similarity search against inferred interest vectors. |
| **Dependencies**   | pgvector, Interest Inference |
| **Algorithm**      | ANN (Approximate Nearest Neighbor) search using pgvector's `<=>` cosine distance operator. Fetch 3–5× more candidates than needed for downstream ranking. |

### 2.9 Recommendation Ranking Module

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Re-rank candidates using multi-signal scoring: semantic similarity, diversity penalty, difficulty appropriateness, freshness, quality score. |
| **Dependencies**   | Candidate Generation, Hype/Quality Detection, User Profile |
| **Algorithm**      | Weighted linear combination: `score = w1·similarity + w2·quality - w3·hype_penalty + w4·diversity_bonus + w5·difficulty_match` |

### 2.10 Hype / Quality Detection Module

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Detect and penalize clickbait / hype content. Score each Reel on a hype scale. |
| **Dependencies**   | Sentence Transformers, scikit-learn |
| **Algorithm**      | 1. Pre-computed hype embeddings from curated hype phrases ("10 AI tools…", "You NEED this…"). 2. Cosine similarity between Reel embedding and hype centroid. 3. High similarity → high hype score → ranking penalty. |
| **Key Design**     | Prevents the system from recommending viral-but-shallow content. |

### 2.11 Explanation Engine

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Generate human-readable explanations for each recommendation: why this interest was detected, why this Reel was chosen. |
| **Dependencies**   | Interest Inference, Recommendation Ranking |
| **Output Format**  | Structured JSON matching the required recommendation schema (see DATA_CONTRACTS.md) |

### 2.12 Recommendation Orchestrator

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Coordinate the full recommendation pipeline: Interest Inference → Candidate Generation → Hype Detection → Ranking → Explanation. |
| **Dependencies**   | All ML modules (2.6–2.11) |
| **Key Design**     | Single entry point for the API layer. Returns fully formed recommendation cards. |

### 2.13 Analytics Service

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Aggregate and serve analytics: interest distribution, recommendation acceptance rate, category breakdown, engagement metrics. |
| **Dependencies**   | Interaction Service, PostgreSQL |
| **Output**         | JSON data consumed by Recharts on the frontend |

### 2.14 Audit Logging Service

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | Record all state-changing operations with actor, action, target, timestamp, and metadata. |
| **Dependencies**   | PostgreSQL |
| **Key Design**     | Append-only table. Never mutate or delete audit records. |

### 2.15 Frontend

| Item              | Detail |
|-------------------|--------|
| **Responsibility** | User-facing SPA: login, Reel feed, recommendation cards, analytics dashboard, profile |
| **Dependencies**   | React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Framer Motion, Recharts |
| **Key Design**     | Mobile-first responsive design. Recommendation cards show all 8 required output fields. |

---

## 3. Module Dependency Graph

```mermaid
graph TD
    FE[Frontend] --> AUTH[Authentication]
    FE --> API[FastAPI Gateway]
    API --> AUTHZ[Authorization]
    AUTHZ --> AUTH
    API --> USER[User Profile]
    API --> REEL[Reel Service]
    API --> INTERACT[Interaction Service]
    API --> ORCH[Recommendation Orchestrator]
    API --> ANALYTICS[Analytics Service]
    API --> AUDIT[Audit Logger]

    ORCH --> INTEREST[Interest Inference]
    ORCH --> CANDIDATE[Candidate Generation]
    ORCH --> RANK[Recommendation Ranking]
    ORCH --> HYPE[Hype/Quality Detection]
    ORCH --> EXPLAIN[Explanation Engine]

    INTEREST --> CONTENT[Content Understanding]
    INTEREST --> INTERACT
    CANDIDATE --> INTEREST
    CANDIDATE --> PGVEC[(pgvector)]
    RANK --> CANDIDATE
    RANK --> HYPE
    RANK --> USER
    EXPLAIN --> INTEREST
    EXPLAIN --> RANK
    CONTENT --> PGVEC
    CONTENT --> ST[Sentence Transformers]
    HYPE --> ST

    USER --> PG[(PostgreSQL)]
    REEL --> PG
    INTERACT --> PG
    ANALYTICS --> PG
    AUDIT --> PG
    REEL --> CONTENT
```

---

## 4. Database Design

### 4.1 Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ INTERACTIONS : has
    USERS ||--o{ USER_INTERESTS : has
    REELS ||--o{ INTERACTIONS : receives
    REELS ||--|| REEL_EMBEDDINGS : has
    USERS ||--o{ RECOMMENDATIONS : receives
    REELS ||--o{ RECOMMENDATIONS : appears_in

    USERS {
        uuid id PK
        string firebase_uid UK
        string email
        string display_name
        string role
        jsonb preferences
        timestamp created_at
        timestamp updated_at
    }

    REELS {
        uuid id PK
        string title
        text description
        string[] tags
        string category
        string difficulty
        string source_url
        float quality_score
        float hype_score
        boolean is_active
        timestamp created_at
    }

    REEL_EMBEDDINGS {
        uuid id PK
        uuid reel_id FK
        vector384 embedding
        timestamp created_at
    }

    INTERACTIONS {
        uuid id PK
        uuid user_id FK
        uuid reel_id FK
        string interaction_type
        integer watch_duration_ms
        jsonb metadata
        timestamp created_at
    }

    USER_INTERESTS {
        uuid id PK
        uuid user_id FK
        string interest_label
        vector384 interest_vector
        float confidence
        timestamp inferred_at
    }

    RECOMMENDATIONS {
        uuid id PK
        uuid user_id FK
        uuid source_reel_id FK
        uuid recommended_reel_id FK
        string interest_detected
        text interest_reason
        string recommended_category
        text recommendation_reason
        string difficulty
        float confidence
        string status
        timestamp created_at
    }

    AUDIT_LOGS {
        bigint id PK
        uuid actor_id FK
        string action
        string resource_type
        uuid resource_id
        jsonb old_value
        jsonb new_value
        string ip_address
        timestamp created_at
    }

    ANALYTICS_EVENTS {
        uuid id PK
        uuid user_id FK
        string event_type
        jsonb event_data
        timestamp created_at
    }
```

### 4.2 Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| **UUIDs as PKs** | Prevents enumeration attacks; safe for distributed generation |
| **`vector(384)` via pgvector** | Matches `all-MiniLM-L6-v2` output dimensionality |
| **Separate `reel_embeddings` table** | Keeps the hot `reels` table lean; embeddings are large and only needed by the ML pipeline |
| **`jsonb` for metadata fields** | Flexible schema for interaction metadata and preferences without migrations |
| **Append-only `audit_logs`** | Immutable audit trail; no UPDATE or DELETE allowed |
| **`interaction_type` enum** | `view`, `like`, `skip`, `share`, `save` — enforced at the application level via Pydantic |

### 4.3 Indexes

```sql
-- Performance-critical indexes
CREATE INDEX idx_interactions_user_created ON interactions (user_id, created_at DESC);
CREATE INDEX idx_interactions_reel          ON interactions (reel_id);
CREATE INDEX idx_reels_category            ON reels (category) WHERE is_active = true;
CREATE INDEX idx_reels_difficulty           ON reels (difficulty) WHERE is_active = true;
CREATE INDEX idx_user_interests_user       ON user_interests (user_id);
CREATE INDEX idx_recommendations_user      ON recommendations (user_id, created_at DESC);
CREATE INDEX idx_audit_logs_actor          ON audit_logs (actor_id, created_at DESC);

-- pgvector ANN index (IVFFlat for speed; switch to HNSW if corpus > 50k)
CREATE INDEX idx_reel_embeddings_vector ON reel_embeddings
    USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
```

---

## 5. API Design

All endpoints are prefixed with `/api/v1`. See `DATA_CONTRACTS.md` for full request/response schemas.

### 5.1 Endpoint Map

| Method | Endpoint | Auth | Module | Description |
|--------|----------|------|--------|-------------|
| `POST` | `/auth/verify` | Public | Auth | Verify Firebase token, return session info |
| `GET` | `/users/me` | Student | User Profile | Get current user profile |
| `PUT` | `/users/me` | Student | User Profile | Update profile / preferences |
| `GET` | `/reels` | Student | Reel Service | List Reels (paginated, filterable) |
| `GET` | `/reels/:id` | Student | Reel Service | Get single Reel |
| `POST` | `/reels` | Admin | Reel Service | Create Reel (triggers embedding) |
| `POST` | `/reels/bulk` | Admin | Reel Service | Bulk import Reels |
| `POST` | `/interactions` | Student | Interaction Service | Record an interaction |
| `GET` | `/interactions/history` | Student | Interaction Service | User's interaction history |
| `GET` | `/recommendations` | Student | Orchestrator | Get personalized recommendations |
| `GET` | `/recommendations/:id` | Student | Orchestrator | Get single recommendation detail |
| `POST` | `/recommendations/:id/feedback` | Student | Interaction Service | Accept / dismiss recommendation |
| `GET` | `/analytics/interests` | Student | Analytics | User's inferred interests |
| `GET` | `/analytics/dashboard` | Student | Analytics | Engagement & recommendation stats |
| `GET` | `/admin/analytics` | Admin | Analytics | System-wide analytics |
| `GET` | `/admin/audit-logs` | Admin | Audit Logger | Query audit trail |
| `GET` | `/health` | Public | — | Health check |

### 5.2 Authentication Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ Frontend │     │ Firebase │     │ FastAPI  │     │ Database │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │  1. Sign in     │               │                 │
     │────────────────>│               │                 │
     │  2. ID Token    │               │                 │
     │<────────────────│               │                 │
     │  3. API call + Bearer token     │                 │
     │────────────────────────────────>│                 │
     │                 │  4. Verify    │                 │
     │                 │<──────────────│                 │
     │                 │  5. Claims    │                 │
     │                 │──────────────>│                 │
     │                 │               │ 6. Upsert user  │
     │                 │               │────────────────>│
     │                 │               │ 7. User record  │
     │                 │               │<────────────────│
     │  8. Response    │               │                 │
     │<────────────────────────────────│                 │
```

---

## 6. ML Pipeline

### 6.1 Pipeline Flow

```
User Interactions
       │
       ▼
┌─────────────────────┐
│ Content Understanding│   Sentence Transformer → 384-dim embeddings
│ (Embedding)          │   per Reel (title + description + tags)
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│ Interest Inference   │   Weighted aggregation → Clustering (DBSCAN)
│                      │   → Map clusters to tech taxonomy
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│ Candidate Generation │   pgvector ANN search on interest centroids
│                      │   → 3-5× over-fetch
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│ Hype/Quality Filter  │   Cosine similarity to hype centroid
│                      │   → Score & penalize clickbait
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│ Recommendation       │   Multi-signal weighted scoring
│ Ranking              │   → Top-K selection with diversity
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│ Explanation Engine   │   Template-based NLG from
│                      │   inference + ranking signals
└──────────┬──────────┘
           ▼
   Recommendation Cards
   (8 required fields)
```

### 6.2 Semantic Interest Inference — The Core Algorithm

This is what separates TECHREEL AI from keyword-matching systems.

**Problem**: A student watches "Java meme", "SWE lifestyle", "Coding interview joke", "Laptop comparison". A keyword matcher recommends another Java video. We must infer **Software Engineering** as the broader interest.

**Solution**:

1. **Embed each interacted Reel** into a 384-dim semantic space using `all-MiniLM-L6-v2`.
2. **Weight embeddings** by interaction signal strength:
   - `like` / `save`: weight 1.0
   - `share`: weight 0.9
   - `view` (watched > 75%): weight 0.7
   - `view` (watched 25–75%): weight 0.4
   - `skip`: weight −0.3 (negative signal)
3. **Cluster** weighted embeddings using DBSCAN (density-based — no need to pre-specify k).
4. **Compute cluster centroids** — each centroid represents a broad interest area.
5. **Map centroids to taxonomy** by finding the nearest label in a pre-embedded tech taxonomy:
   - `Software Engineering`, `Data Science`, `Cloud Computing`, `DevOps`, `Cybersecurity`, `Web Development`, `Mobile Development`, `System Design`, `AI/ML`, `DSA & Algorithms`, etc.
6. **Confidence** = cluster density × average interaction weight.

### 6.3 Hype Detection

Pre-curated hype phrases (seeded, expandable):
```
"10 tools that will..."
"You NEED to learn..."
"This will replace..."
"Get a job in 30 days..."
"AI tools that will make you..."
```

These are embedded into a **hype centroid**. Every candidate Reel's embedding is compared to this centroid. High cosine similarity → high `hype_score` → ranking penalty.

### 6.4 Technology Taxonomy

A fixed, pre-embedded taxonomy of ~30 tech categories used for interest mapping and recommendation categorization:

| Category | Example Topics |
|----------|----------------|
| Software Engineering | Design patterns, SDLC, code review |
| Data Structures & Algorithms | DSA, competitive programming, Big-O |
| System Design | Scalability, distributed systems, CAP |
| Web Development | React, CSS, Node.js, REST APIs |
| Cloud Computing | AWS, GCP, Azure, serverless |
| DevOps & SRE | CI/CD, Docker, Kubernetes, monitoring |
| Cybersecurity | Network security, pen testing, OWASP |
| AI & Machine Learning | Neural networks, NLP, computer vision |
| Data Science | Statistics, pandas, visualization |
| Mobile Development | iOS, Android, Flutter, React Native |
| Database Engineering | SQL, NoSQL, query optimization |
| Blockchain & Web3 | Smart contracts, DeFi, consensus |
| Game Development | Unity, Unreal, game physics |
| Embedded / IoT | Arduino, Raspberry Pi, firmware |
| Open Source | Contributing, licensing, community |

---

## 7. Frontend Architecture

```
frontend/
├── src/
│   ├── app/                    # App shell, routing, providers
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── auth/               # Login, signup, protected route
│   │   ├── feed/               # Reel feed, Reel card
│   │   ├── recommendations/    # Recommendation card, list
│   │   ├── analytics/          # Charts, dashboards
│   │   └── layout/             # Navbar, sidebar, footer
│   ├── hooks/                  # Custom React hooks
│   ├── lib/                    # Firebase config, API client, utils
│   ├── pages/                  # Route-level page components
│   ├── stores/                 # State management (Zustand or Context)
│   └── types/                  # TypeScript type definitions
├── public/
├── index.html
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── package.json
```

### 7.1 Key Pages

| Page | Route | Description |
|------|-------|-------------|
| Login | `/login` | Firebase Auth (Google + Email) |
| Feed | `/feed` | Scrollable Reel feed with interaction buttons |
| Recommendations | `/recommendations` | Personalized recommendation cards (8-field output) |
| Analytics | `/analytics` | Recharts dashboard — interests, engagement, history |
| Profile | `/profile` | User profile & preferences |
| Admin | `/admin` | Admin panel (users, reels, analytics, audit logs) |

### 7.2 Recommendation Card Component

Each card displays the **8 required fields**:

```
┌─────────────────────────────────────────────┐
│  📹 Current Reel: "Java Programming Meme"   │
│  🎯 Interest: Software Engineering          │
│  💡 Why: You engage with content about       │
│     programming culture and development      │
│     workflows, indicating a broad interest   │
│     in software engineering.                 │
│                                              │
│  ✨ Recommended: "System Design Basics"      │
│  📂 Category: System Design                 │
│  🔍 Why This: System design is a core       │
│     software engineering skill that aligns   │
│     with your engagement patterns.           │
│  📊 Difficulty: Intermediate                │
│  🎯 Confidence: 87%                         │
└─────────────────────────────────────────────┘
```

---

## 8. Directory Structure

```
techreel-ai/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI app factory
│   │   ├── config.py                  # Settings (Pydantic BaseSettings)
│   │   ├── database.py                # SQLAlchemy async engine + session
│   │   ├── dependencies.py            # Shared FastAPI dependencies
│   │   ├── auth/
│   │   │   ├── firebase.py            # Firebase Admin SDK init
│   │   │   ├── middleware.py          # JWT verification middleware
│   │   │   └── rbac.py               # Role-based access control
│   │   ├── models/                    # SQLAlchemy ORM models
│   │   │   ├── user.py
│   │   │   ├── reel.py
│   │   │   ├── interaction.py
│   │   │   ├── recommendation.py
│   │   │   └── audit.py
│   │   ├── schemas/                   # Pydantic request/response schemas
│   │   │   ├── user.py
│   │   │   ├── reel.py
│   │   │   ├── interaction.py
│   │   │   ├── recommendation.py
│   │   │   └── analytics.py
│   │   ├── routers/                   # FastAPI routers (one per domain)
│   │   │   ├── auth.py
│   │   │   ├── users.py
│   │   │   ├── reels.py
│   │   │   ├── interactions.py
│   │   │   ├── recommendations.py
│   │   │   ├── analytics.py
│   │   │   └── admin.py
│   │   ├── services/                  # Business logic layer
│   │   │   ├── user_service.py
│   │   │   ├── reel_service.py
│   │   │   ├── interaction_service.py
│   │   │   └── analytics_service.py
│   │   ├── ml/                        # ML pipeline modules
│   │   │   ├── embeddings.py          # Content Understanding
│   │   │   ├── interest_inference.py  # Interest Inference
│   │   │   ├── candidate_gen.py       # Candidate Generation
│   │   │   ├── ranking.py            # Recommendation Ranking
│   │   │   ├── hype_detector.py      # Hype/Quality Detection
│   │   │   ├── explainer.py          # Explanation Engine
│   │   │   ├── orchestrator.py       # Recommendation Orchestrator
│   │   │   └── taxonomy.py           # Tech taxonomy definitions
│   │   └── utils/
│   │       ├── audit.py              # Audit logging helper
│   │       └── pagination.py         # Cursor/offset pagination
│   ├── alembic/                       # Database migrations
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── conftest.py
│   ├── seed/                          # Demo data seeder
│   │   ├── seed_reels.py
│   │   ├── seed_users.py
│   │   └── data/
│   │       └── demo_reels.json
│   ├── alembic.ini
│   ├── pyproject.toml
│   └── requirements.txt
├── frontend/
│   └── (see Section 7)
├── docker-compose.yml
├── .env.example
├── .gitignore
├── ARCHITECTURE.md
├── SECURITY.md
├── DATA_CONTRACTS.md
├── DEVELOPMENT_PLAN.md
└── README.md
```

---

## 9. Data Consistency Model

| Concern | Strategy |
|---------|----------|
| **Embedding consistency** | Embeddings are generated synchronously on Reel ingest. A Reel without an embedding is not queryable. |
| **Interest staleness** | User interests are re-computed on each recommendation request (lazy evaluation). For performance, cache with a 15-minute TTL. |
| **Recommendation freshness** | Recommendations are generated on-demand, never pre-computed and cached indefinitely. |
| **Interaction ordering** | Interactions are timestamped server-side (not client-side) to prevent clock skew. |
| **Demo data isolation** | Demo users have `role = 'demo'`. Demo data is seeded with a fixed UUID namespace to enable deterministic cleanup. Demo users cannot modify non-demo data. |

---

## 10. Demo Data Isolation

For hackathon demos, the system seeds a sandboxed dataset:

- **Demo users**: 3 pre-created accounts with different interest profiles
- **Demo reels**: 50 curated Reels across all taxonomy categories
- **Demo interactions**: Pre-generated interaction histories to demonstrate inference
- **Isolation**: All demo entities share a fixed UUID prefix (`demo-xxxx`). A single admin endpoint can reset all demo data without affecting real users.

---

## 11. Deployment (Hackathon)

| Component | Deployment |
|-----------|------------|
| PostgreSQL + pgvector | Docker container (local) or managed instance |
| FastAPI | Uvicorn, Docker container |
| Frontend | Vite dev server (local) or static build |
| Firebase | Google Cloud (managed) |
| ML Models | Downloaded on first run, cached locally |
