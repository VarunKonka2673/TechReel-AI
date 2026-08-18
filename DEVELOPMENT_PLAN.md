# TECHREEL AI — Development Plan

> Phased implementation plan from foundation to polish. Each phase is independently demoable.

---

## Phase Overview

| Phase | Name | Duration | Deliverable |
|-------|------|----------|-------------|
| **0** | Foundation | Day 1 (2h) | Project scaffold, DB, config, health check |
| **1** | Auth & Users | Day 1 (3h) | Firebase auth, RBAC, user profiles |
| **2** | Reels & Interactions | Day 1 (3h) | Reel CRUD, interaction recording, seed data |
| **3** | ML Pipeline | Day 2 (5h) | Embeddings, interest inference, candidate gen, hype detection, ranking, explanations |
| **4** | Recommendation API | Day 2 (2h) | Orchestrator, recommendation endpoint, full pipeline integration |
| **5** | Frontend Core | Day 2 (4h) | React app, auth flow, feed, recommendation cards |
| **6** | Analytics & Dashboard | Day 3 (3h) | Analytics API, Recharts dashboard |
| **7** | Polish & Demo | Day 3 (3h) | Animations, demo flow, audit logs, final testing |

---

## Phase 0 — Foundation

### Objectives
- Scaffold backend and frontend projects
- Set up PostgreSQL + pgvector
- Establish configuration management
- Create health check endpoint

### Tasks

#### Backend Setup
- [ ] Initialize Python project with `pyproject.toml`
- [ ] Create `requirements.txt` with pinned dependencies
- [ ] Set up FastAPI app factory (`app/main.py`)
- [ ] Implement Pydantic `Settings` class from `.env` (`app/config.py`)
- [ ] Set up SQLAlchemy async engine + session factory (`app/database.py`)
- [ ] Create Alembic migration setup
- [ ] Write initial migration: enable pgvector extension + create all tables
- [ ] Implement `GET /api/v1/health` endpoint
- [ ] Set up structured logging (JSON format)
- [ ] Configure CORS middleware
- [ ] Add Docker Compose: PostgreSQL 16 + pgvector

#### Frontend Setup
- [ ] Initialize Vite + React + TypeScript project
- [ ] Install and configure Tailwind CSS v3
- [ ] Install shadcn/ui and initialize
- [ ] Install Framer Motion, Recharts
- [ ] Create API client utility (`lib/api.ts`)
- [ ] Set up project directory structure (see ARCHITECTURE.md §7)
- [ ] Create base layout component

#### Verification
- [ ] `docker-compose up` starts PostgreSQL
- [ ] Backend starts, `GET /health` returns `200`
- [ ] Frontend starts on `:5173`, renders base layout

---

## Phase 1 — Authentication & Users

### Objectives
- Firebase Authentication integration
- Server-side JWT verification
- RBAC middleware
- User profile CRUD

### Tasks

#### Authentication
- [ ] Set up Firebase project (if not exists)
- [ ] Install `firebase-admin` Python SDK
- [ ] Implement Firebase Admin SDK initialization (`auth/firebase.py`)
- [ ] Implement JWT verification middleware (`auth/middleware.py`)
- [ ] Create `get_current_user` FastAPI dependency
- [ ] Implement `POST /api/v1/auth/verify` endpoint

#### Authorization
- [ ] Implement `require_role()` dependency (`auth/rbac.py`)
- [ ] Create role definitions: `student`, `admin`, `demo`
- [ ] Add role checks to dependency injection chain

#### User Profile
- [ ] Create `User` SQLAlchemy model (`models/user.py`)
- [ ] Create Pydantic schemas (`schemas/user.py`)
- [ ] Implement `UserService` (`services/user_service.py`)
  - [ ] `upsert_from_firebase()` — create or update user on first login
  - [ ] `get_profile()`
  - [ ] `update_profile()`
- [ ] Create user router (`routers/users.py`)
  - [ ] `GET /api/v1/users/me`
  - [ ] `PUT /api/v1/users/me`
- [ ] Write Alembic migration for users table

#### Frontend Auth
- [ ] Install Firebase JS SDK
- [ ] Create Firebase config (`lib/firebase.ts`)
- [ ] Implement `AuthProvider` context
- [ ] Build login page with Google Sign-In + Email
- [ ] Implement `ProtectedRoute` component
- [ ] Add auth token to API client headers

#### Verification
- [ ] Login with Google → token verified → user created in DB
- [ ] `GET /users/me` returns profile
- [ ] Unauthenticated requests return 401
- [ ] Non-admin requests to admin routes return 403

---

## Phase 2 — Reels & Interactions

### Objectives
- Reel CRUD with admin controls
- Interaction recording
- Demo data seeding

### Tasks

#### Reel Service
- [ ] Create `Reel` SQLAlchemy model (`models/reel.py`)
- [ ] Create `ReelEmbedding` model with `vector(384)` column
- [ ] Create Pydantic schemas (`schemas/reel.py`)
- [ ] Implement `ReelService` (`services/reel_service.py`)
  - [ ] `create_reel()` — includes embedding generation trigger
  - [ ] `bulk_create()`
  - [ ] `list_reels()` — paginated, filterable
  - [ ] `get_reel()`
- [ ] Create reel router (`routers/reels.py`)
- [ ] Write Alembic migration for reels + reel_embeddings tables

#### Interaction Service
- [ ] Create `Interaction` SQLAlchemy model (`models/interaction.py`)
- [ ] Create Pydantic schemas (`schemas/interaction.py`)
- [ ] Implement `InteractionService` (`services/interaction_service.py`)
  - [ ] `record_interaction()`
  - [ ] `get_user_history()`
  - [ ] `get_recent_interactions()` — for ML pipeline
- [ ] Create interaction router (`routers/interactions.py`)
- [ ] Write Alembic migration for interactions table

#### Demo Data
- [ ] Create `seed/data/demo_reels.json` — 50 curated tech Reels across all categories
- [ ] Create `seed/seed_reels.py` — bulk import script
- [ ] Create `seed/seed_users.py` — 3 demo users with pre-set interaction histories
- [ ] Ensure all demo data uses `demo-` UUID prefix

#### Frontend
- [ ] Build Reel feed page
- [ ] Build Reel card component (title, description, category, tags)
- [ ] Implement interaction buttons (like, skip, share, save)
- [ ] Wire interaction recording to API

#### Verification
- [ ] Seed 50 demo Reels into database
- [ ] Create interactions via API → stored correctly
- [ ] Feed page displays Reels and records interactions
- [ ] Admin can create Reels; students cannot

---

## Phase 3 — ML Pipeline

### Objectives
- Build the complete ML recommendation pipeline
- All 6 ML modules: Content Understanding → Interest Inference → Candidate Generation → Hype Detection → Ranking → Explanation

### Tasks

#### Content Understanding (`ml/embeddings.py`)
- [ ] Load `all-MiniLM-L6-v2` Sentence Transformer model
- [ ] Implement `generate_embedding(text: str) -> list[float]`
- [ ] Implement `embed_reel(reel: Reel) -> list[float]` — combines title + description + tags
- [ ] Implement batch embedding for bulk import
- [ ] Hook into Reel creation: auto-generate and store embedding on ingest

#### Tech Taxonomy (`ml/taxonomy.py`)
- [ ] Define taxonomy of ~30 tech categories with descriptions
- [ ] Pre-compute and cache taxonomy embeddings at startup
- [ ] Implement `map_to_taxonomy(vector) -> (label, confidence)`

#### Interest Inference (`ml/interest_inference.py`)
- [ ] Fetch recent user interaction embeddings with weights
  - [ ] like/save: 1.0, share: 0.9, view(>75%): 0.7, view(25-75%): 0.4, skip: -0.3
- [ ] Compute weighted centroid
- [ ] Cluster using DBSCAN (or fallback to weighted centroid if < 5 interactions)
- [ ] Map each cluster centroid to taxonomy label
- [ ] Return `list[InferredInterest]` with confidence scores
- [ ] Store in `user_interests` table

#### Candidate Generation (`ml/candidate_gen.py`)
- [ ] Implement pgvector ANN query using interest vectors
- [ ] Fetch 5× candidates per interest (e.g., 40 candidates for 8 final recommendations)
- [ ] Exclude already-interacted Reels
- [ ] Implement diversity constraint: no more than 3 candidates per category

#### Hype/Quality Detection (`ml/hype_detector.py`)
- [ ] Define curated list of hype phrases
- [ ] Compute hype centroid embedding at startup
- [ ] Implement `score_hype(reel_embedding) -> float` (0.0 – 1.0)
- [ ] Implement quality scoring heuristics (tag count, description length, category specificity)
- [ ] Store hype_score and quality_score on Reel creation

#### Recommendation Ranking (`ml/ranking.py`)
- [ ] Implement multi-signal ranking function:
  ```
  score = w1·similarity + w2·quality - w3·hype_penalty + w4·diversity_bonus + w5·difficulty_match
  ```
- [ ] Tune weights: similarity=0.35, quality=0.25, hype_penalty=0.20, diversity=0.10, difficulty=0.10
- [ ] Apply diversity re-ranking: ensure top-K spans ≥3 different categories
- [ ] Return ranked list with scores

#### Explanation Engine (`ml/explainer.py`)
- [ ] Generate `interest_reason` from taxonomy mapping + source interactions
- [ ] Generate `recommendation_reason` from ranking signals
- [ ] Template-based generation with dynamic slot filling
- [ ] Ensure explanations are human-readable, specific, and non-generic

#### Verification
- [ ] Unit test: embedding generation produces 384-dim vector
- [ ] Unit test: hype phrases score > 0.7 on hype detector
- [ ] Unit test: taxonomy mapping maps "React tutorial" → "Web Development"
- [ ] Integration test: full pipeline with demo user → returns valid recommendations
- [ ] Verify: "Java meme" + "SWE lifestyle" + "coding interview" → infers "Software Engineering", NOT "Java"

---

## Phase 4 — Recommendation API

### Objectives
- Wire ML pipeline into FastAPI
- Implement recommendation orchestrator
- Complete recommendation endpoints

### Tasks

#### Orchestrator (`ml/orchestrator.py`)
- [ ] Implement `generate_recommendations(user_id, limit) -> list[RecommendationCard]`
- [ ] Pipeline: Interest Inference → Candidate Gen → Hype Filter → Ranking → Explanation
- [ ] Store recommendations in `recommendations` table
- [ ] Handle cold-start: < 3 interactions → return popular/diverse Reels with explanation

#### Recommendation Router (`routers/recommendations.py`)
- [ ] `GET /api/v1/recommendations` — full pipeline
- [ ] `GET /api/v1/recommendations/:id` — single recommendation
- [ ] `POST /api/v1/recommendations/:id/feedback` — accept/dismiss

#### Recommendation Model & Schema
- [ ] Create `Recommendation` SQLAlchemy model (`models/recommendation.py`)
- [ ] Create Pydantic schemas (`schemas/recommendation.py`)
- [ ] Write Alembic migration for recommendations table

#### Verification
- [ ] Demo user with seeded interactions → `GET /recommendations` returns valid cards
- [ ] All 8 required fields are present and non-null
- [ ] Hype content is deprioritized
- [ ] Recommendations span multiple categories
- [ ] Feedback updates recommendation status

---

## Phase 5 — Frontend Core

### Objectives
- Complete React SPA
- Recommendation card display with all 8 fields
- Polished UI with Tailwind + shadcn/ui + Framer Motion

### Tasks

#### Pages & Routing
- [ ] Set up React Router with routes: `/login`, `/feed`, `/recommendations`, `/analytics`, `/profile`
- [ ] Implement page-level loading states and error boundaries

#### Feed Page
- [ ] Responsive Reel card grid/list
- [ ] Interaction buttons with optimistic UI updates
- [ ] Infinite scroll or pagination
- [ ] Framer Motion entry animations

#### Recommendation Page
- [ ] Build `RecommendationCard` component displaying all 8 fields
- [ ] Accept/Dismiss buttons with feedback submission
- [ ] Confidence visualization (progress bar or badge)
- [ ] Difficulty badge (color-coded)
- [ ] Category chip/tag
- [ ] Framer Motion card entrance animations (staggered)

#### Profile Page
- [ ] Display user info
- [ ] Preference editor (difficulty, excluded categories)
- [ ] Interaction history list

#### Shared Components
- [ ] Navbar with user avatar + logout
- [ ] Loading skeletons (shadcn/ui Skeleton)
- [ ] Empty state illustrations
- [ ] Toast notifications (shadcn/ui Toast)

#### Verification
- [ ] Login → Feed → interact with Reels → Recommendations page shows cards
- [ ] All 8 fields visible on recommendation cards
- [ ] Responsive on mobile viewports
- [ ] Animations smooth (no layout shift)

---

## Phase 6 — Analytics & Dashboard

### Objectives
- Analytics API endpoints
- Recharts-powered dashboard

### Tasks

#### Backend Analytics
- [ ] Implement `AnalyticsService` (`services/analytics_service.py`)
  - [ ] `get_user_interests()` — current inferred interests
  - [ ] `get_dashboard_data()` — engagement + recommendation stats
  - [ ] `get_admin_analytics()` — system-wide stats
- [ ] Create Pydantic schemas (`schemas/analytics.py`)
- [ ] Create analytics router (`routers/analytics.py`)

#### Audit Logging
- [ ] Create `AuditLog` SQLAlchemy model (`models/audit.py`)
- [ ] Implement audit logging utility (`utils/audit.py`)
- [ ] Hook audit logging into all state-changing endpoints
- [ ] Create admin audit log query endpoint

#### Frontend Dashboard
- [ ] Interest distribution pie/donut chart (Recharts)
- [ ] Daily engagement line chart
- [ ] Recommendation acceptance rate bar chart
- [ ] Category breakdown radar chart
- [ ] Interest confidence bar chart
- [ ] All charts animated with Framer Motion

#### Verification
- [ ] Dashboard loads with real data from demo user
- [ ] Charts render correctly with Recharts
- [ ] Audit logs capture state changes
- [ ] Admin can query audit logs

---

## Phase 7 — Polish & Demo

### Objectives
- End-to-end demo flow
- Performance optimization
- Final testing
- Presentation readiness

### Tasks

#### Demo Flow
- [ ] Create guided demo script: login → browse → interact → get recommendations → view analytics
- [ ] Verify demo data produces compelling recommendations
- [ ] Verify the "Java meme" scenario works correctly
- [ ] Test cold-start flow (new user, zero interactions)

#### Polish
- [ ] Add dark mode support (Tailwind `dark:` classes)
- [ ] Add micro-animations to all interactive elements
- [ ] Glassmorphism effects on cards
- [ ] Loading states for all async operations
- [ ] Error boundaries with friendly messages

#### Testing
- [ ] Backend unit tests (Pytest): ML pipeline, services, auth
- [ ] Backend integration tests (Pytest): full API flow with test DB
- [ ] Frontend unit tests (Vitest): components, hooks
- [ ] E2E tests (Playwright): login → interact → recommend flow
- [ ] Performance: recommendation generation < 2 seconds

#### Documentation
- [ ] Update README with setup instructions, demo guide, screenshots
- [ ] Record a 3-minute demo video walkthrough
- [ ] Document ML algorithm decisions

#### Verification
- [ ] Full demo flow works end-to-end
- [ ] All tests pass
- [ ] No console errors
- [ ] Recommendation quality is compelling

---

## Dependency Installation Order

### Backend (Python 3.11+)

```
# Core
fastapi==0.115.*
uvicorn[standard]==0.34.*
pydantic==2.*
pydantic-settings==2.*
sqlalchemy[asyncio]==2.*
asyncpg==0.30.*
alembic==1.*

# Auth
firebase-admin==6.*

# ML
sentence-transformers==3.*
scikit-learn==1.*
numpy==1.*
pandas==2.*

# pgvector
pgvector==0.3.*

# Utilities
python-dotenv==1.*
slowapi==0.1.*
structlog==24.*

# Testing
pytest==8.*
pytest-asyncio==0.24.*
httpx==0.28.*       # For TestClient
factory-boy==3.*    # Test fixtures
```

### Frontend (Node 20+)

```
# Core
react, react-dom, react-router-dom
typescript, @types/react, @types/react-dom

# UI
tailwindcss, postcss, autoprefixer
@shadcn/ui (via CLI)
framer-motion
recharts

# Firebase
firebase

# HTTP
axios (or fetch wrapper)

# Testing
vitest, @testing-library/react
playwright
```

---

## Risk Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Sentence Transformer download slow | Blocks ML pipeline | Pre-download model in Phase 0; cache locally |
| pgvector extension not available | Blocks candidate gen | Docker Compose uses `pgvector/pgvector:pg16`; verified in Phase 0 |
| Firebase setup complexity | Blocks auth | Use Firebase Emulator for local dev |
| Cold-start (no interactions) | Empty recommendations | Fallback to popularity-based + diverse selection with clear explanation |
| Demo data quality | Weak demo | Curate 50 Reels manually; pre-generate interaction histories |
| Recommendation quality | Core failure | Extensive testing in Phase 3; tunable weights; manual spot-checks |
