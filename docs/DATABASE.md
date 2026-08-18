# TECHREEL AI — Database Reference

This document provides a detailed overview of the database design, architecture, schemas, and consistency models used in TechReel AI.

---

## 1. Entity-Relationship Overview

```
          ┌─────────────┐
          │    users    │
          └─┬───┬───┬───┘
            │   │   │
            │   │   └─────────────────────────────────────┐
            │   └───────────────┐                         │
            ▼                   ▼                         ▼
    ┌──────────────┐      ┌───────────┐           ┌──────────────┐
    │ interactions │      │ interests │           │ audit_logs   │
    └───────┬──────┘      └───────────┘           └──────────────┘
            │
            ▼
        ┌───────┐
        │ reels │◄────────────────────────────────────────┐
        └───┬───┘                                         │
            │                                             │
            ├───────────────┐                             │
            ▼               ▼                             ▼
    ┌──────────────┐ ┌─────────────┐             ┌─────────────────┐
    │ recommendations│ │ reel_embeddings│         │ change_events   │
    └──────────────┘ └─────────────┘             └─────────────────┘
```

- **User**: Parent to `interactions`, `interests`, `recommendations`, `audit_logs`, and `change_events`.
- **Reel**: Parent to `interactions`, `reel_embeddings`, and `recommendations` (both `current_reel` and `recommended_reel`).
- **Interaction & ChangeEvent**: Linked through a transactional model where each state change produces a `change_events` entry for out-of-band processing.

---

## 2. Table Descriptions

### 2.1 `users`
Represents registered users. Authentication is handled externally by Firebase; local profiles sync on first login.
- `id`: UUID primary key.
- `email`: Indexed and unique. Matches the email stored in Firebase.
- `display_name`: User's display name.
- `role`: Enum (`student`, `admin`).
- `created_at` / `updated_at`: Timezone-aware UTC timestamps.
- `version`: Integer tracking entity version for optimistic locking.

### 2.2 `reels`
Represents video content metadata.
- `id`: UUID primary key.
- `title` / `description` / `transcript`: Content metadata and transcription text for embedding generation.
- `category`: Enum (`AI`, `DSA`, `Java`, `HLD`, `Cybersecurity`, `Cloud`, `Hardware`, `Career`, `Other`).
- `difficulty`: Enum (`Beginner`, `Intermediate`, `Advanced`).
- `quality_score` / `hype_score`: Decimal scores (0.0 to 1.0) derived by ML quality pipeline.
- `is_demo_data`: Boolean flag separating seeded demo content from production user/admin content.
- `version`: Integer tracking entity version for optimistic locking.

### 2.3 `reel_embeddings`
Stores the high-dimensional vector representations of reels for vector similarity search.
- `id`: UUID primary key.
- `reel_id`: Foreign key to `reels.id` (on cascade delete).
- `embedding`: `Vector(384)` matching the `all-MiniLM-L6-v2` Sentence Transformer output dimension.
- `model_version`: Tracks the ML embedding model version to handle future upgrades.

### 2.4 `interactions`
Stores student interaction signals. Very write-heavy.
- `id`: UUID primary key.
- `user_id` / `reel_id`: Foreign keys matching user and reel.
- `watch_duration`: Integer duration in milliseconds (must be non-negative).
- `completion_percentage`: Decimal watch completion rate (0.0 to 100.0).
- `liked` / `saved` / `shared` / `replayed`: Boolean event flags.
- `occurred_at`: Timezone-aware UTC timestamp.
- `is_demo_data`: Boolean flag indicating if this interaction was generated for or by a demo/sandbox user.
- `version`: Integer tracking optimistic lock version.

### 2.5 `interests`
Stores inferred technology interests aggregated from user interactions.
- `id`: UUID primary key.
- `user_id`: Foreign key to `users.id`.
- `topic`: String category or keyword interest label.
- `score` / `confidence`: Float confidence metrics between 0.0 and 1.0.
- `evidence_count`: Number of interactions backing this inference (non-negative).
- `model_version`: Version of interest inference algorithm.
- `version`: Integer tracking optimistic lock version.

### 2.6 `recommendations`
Stores generated recommendations with explanations.
- `id`: UUID primary key.
- `user_id`: Foreign key to `users.id`.
- `current_reel_id`: Triggering reel (foreign key to `reels.id`).
- `recommended_reel_id`: Target recommended reel (foreign key to `reels.id`).
- `interest_detected` / `why` / `category` / `why_recommended` / `difficulty` / `confidence`: Explanations and metadata matching the required 8 recommendation fields.
- `model_version`: Tracks orchestrator version.

### 2.7 `audit_logs`
Immutable log of system events.
- `id`: UUID primary key.
- `user_id`: Nullable foreign key matching the actor.
- `action` / `resource_type` / `resource_id`: Event metadata.
- `timestamp`: Timezone-aware UTC time.
- `metadata`: JSONB containing extra event fields. Plaintext secrets are strictly stripped.

### 2.8 `change_events`
Transactional outbox table tracking state mutations. Used to trigger asynchronous interest and analytics recalculation.
- `id`: UUID primary key.
- `entity_type` / `entity_id`: Identifies the mutated record.
- `operation`: Enum (`CREATE`, `UPDATE`, `DELETE`).
- `entity_version`: Version of the modified record.
- `actor_id`: Nullable foreign key matching the actor.
- `is_demo_data`: Ensures demo events are isolated during background processing.
- `processed_at`: Timezone-aware timestamp filled when the background processor consumes the event.

---

## 3. Important Indexes

Indexes are optimized for common application query patterns:
- `idx_users_email`: Unique index on `users.email`.
- `idx_interactions_lookup`: Composite index on `(user_id, reel_id, occurred_at)` for quick interaction history lookups.
- `idx_interests_lookup`: Composite index on `(user_id, topic)` for user profile updates.
- `idx_recommendations_lookup`: Composite index on `(user_id, created_at DESC)` for personal feeds.
- `idx_audit_logs_lookup`: Composite index on `(user_id, timestamp DESC)` for log auditing.
- `idx_change_events_unprocessed`: Filtered index on `(entity_type, entity_id)` where `processed_at IS NULL` to speed up outbox polls.

---

## 4. Integrity Constraints

Data validation is enforced at both the database level (via SQL DDL constraints) and application level (via Pydantic):
- `chk_reel_quality_score_range`: Enforces `quality_score >= 0.0 AND quality_score <= 1.0`.
- `chk_reel_hype_score_range`: Enforces `hype_score >= 0.0 AND hype_score <= 1.0`.
- `chk_interaction_completion_range`: Enforces `completion_percentage >= 0.0 AND completion_percentage <= 100.0`.
- `chk_interaction_watch_duration_non_negative`: Enforces `watch_duration >= 0`.
- `chk_interest_score_range` & `chk_interest_confidence_range`: Enforces values between `0.0` and `1.0`.
- `chk_rec_confidence_range`: Enforces `confidence >= 0.0 AND confidence <= 1.0`.
- `chk_change_entity_version_min`: Enforces `entity_version >= 1`.
- Nullability constraints (e.g., `NOT NULL`) on all required database fields.
- Referentially complete foreign keys: `ON DELETE CASCADE` for child tables (`reel_embeddings`, `interactions`, `recommendations`), and `ON DELETE SET NULL` for logging tables (`audit_logs`, `change_events`).

---

## 5. Concurrency & Versioning Strategy

### 5.1 Optimistic Locking
To prevent race conditions and dirty writes when multiple sessions edit the same mutable resource (such as User profiles or Reel metadata), TechReel AI uses optimistic concurrency control:
- All mutable models include a `version` column.
- SQLAlchemy is configured using `version_id_col` to append `WHERE version = :expected_version` to update statements.
- If another session modified the version in the meantime, the update matches 0 rows, and SQLAlchemy raises `StaleDataError`.
- The application catches this error, rolls back the transaction, and prompts the user to reload the state or automatically retries.

### 5.2 Transactional Change Events (Outbox Pattern)
When an interaction is created, the creation of the interaction record and the corresponding `change_event` outbox record are grouped inside a single database transaction:
```python
async with db.begin():
    db.add(interaction)
    db.add(change_event)
```
This guarantees atomic commits. If either step fails, the entire transaction is rolled back.

---

## 6. Consistency Model

TechReel AI distinguishes between strong and eventual consistency layers:

| Strong Consistency (Synchronous) | Eventual Consistency (Asynchronous) |
|-----------------------------------|--------------------------------------|
| User Profiles & Authentication   | User Interests Profile (Background)  |
| Raw Interactions (Feed logs)      | Content Embeddings (Ingestion Queue) |
| System Recommendations            | Global & Personal Analytics          |
| Authorization & Access Controls   | Derived Recommendation Features      |

---

## 7. Demo Data Isolation

To prevent sandboxed hackathon or testing data from polluting production feeds or analytics:
- Tables holding user behavior or content (`reels`, `interactions`, `change_events`) include an `is_demo_data` boolean column.
- Production recommendation algorithms and analytical dashboards apply explicit `WHERE is_demo_data = false` filters.
- Admin utilities provide a namespace-specific bulk delete using `is_demo_data = true` to clean up the sandbox environment cleanly.

---

## 8. Migration Commands

We use Alembic for versioned schema management.

```bash
# Apply migrations to update the database to the latest schema
alembic upgrade head

# Roll back the database schema by one revision
alembic downgrade -1

# Create a new autogenerated schema migration script
alembic revision --autogenerate -m "description"
```
