# TECHREEL AI — Data Contracts

> Canonical request/response schemas for all API endpoints. All schemas are enforced by Pydantic v2 on the backend and TypeScript types on the frontend.

---

## 1. Common Types

### 1.1 Pagination

```typescript
// Request (query params)
interface PaginationParams {
  page?: number;      // Default: 1, Min: 1
  page_size?: number; // Default: 20, Min: 1, Max: 50
}

// Response wrapper
interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}
```

### 1.2 Error Response

```typescript
interface ErrorResponse {
  error: {
    code: string;       // e.g., "VALIDATION_ERROR", "NOT_FOUND", "FORBIDDEN"
    message: string;    // Human-readable
    details?: Array<{
      field: string;
      message: string;
    }>;
  };
}
```

### 1.3 Enums

```typescript
type UserRole = "student" | "admin" | "demo";

type InteractionType = "view" | "like" | "skip" | "share" | "save";

type Difficulty = "beginner" | "intermediate" | "advanced";

type RecommendationStatus = "pending" | "accepted" | "dismissed";

type ReelCategory =
  | "software_engineering"
  | "dsa"
  | "system_design"
  | "web_development"
  | "cloud_computing"
  | "devops"
  | "cybersecurity"
  | "ai_ml"
  | "data_science"
  | "mobile_development"
  | "database_engineering"
  | "blockchain"
  | "game_development"
  | "embedded_iot"
  | "open_source"
  | "general_tech";
```

---

## 2. Authentication

### 2.1 `POST /api/v1/auth/verify`

**Request:**
```typescript
interface AuthVerifyRequest {
  id_token: string; // Firebase ID token
}
```

**Response (200):**
```typescript
interface AuthVerifyResponse {
  user: {
    id: string;           // UUID
    firebase_uid: string;
    email: string;
    display_name: string;
    role: UserRole;
    created_at: string;   // ISO 8601
  };
  is_new_user: boolean;
}
```

---

## 3. User Profile

### 3.1 `GET /api/v1/users/me`

**Response (200):**
```typescript
interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  role: UserRole;
  preferences: {
    difficulty_preference?: Difficulty;
    excluded_categories?: ReelCategory[];
  };
  created_at: string;
  updated_at: string;
}
```

### 3.2 `PUT /api/v1/users/me`

**Request:**
```typescript
interface UpdateProfileRequest {
  display_name?: string;          // Min: 1, Max: 100
  preferences?: {
    difficulty_preference?: Difficulty;
    excluded_categories?: ReelCategory[];
  };
}
```

**Response (200):** `UserProfile`

---

## 4. Reels

### 4.1 `GET /api/v1/reels`

**Query Parameters:**
```typescript
interface ReelListParams extends PaginationParams {
  category?: ReelCategory;
  difficulty?: Difficulty;
  search?: string;          // Full-text search on title + description
}
```

**Response (200):** `PaginatedResponse<Reel>`

### 4.2 `GET /api/v1/reels/:id`

**Response (200):**
```typescript
interface Reel {
  id: string;
  title: string;
  description: string;
  tags: string[];
  category: ReelCategory;
  difficulty: Difficulty;
  source_url: string;
  quality_score: number;    // 0.0 - 1.0
  hype_score: number;       // 0.0 - 1.0 (lower is better)
  is_active: boolean;
  created_at: string;
}
```

### 4.3 `POST /api/v1/reels` (Admin)

**Request:**
```typescript
interface CreateReelRequest {
  title: string;            // Min: 1, Max: 200
  description: string;      // Min: 1, Max: 2000
  tags: string[];           // Min: 1, Max: 10 tags
  category: ReelCategory;
  difficulty: Difficulty;
  source_url: string;       // Valid URL
}
```

**Response (201):** `Reel` (with server-generated `quality_score`, `hype_score`)

### 4.4 `POST /api/v1/reels/bulk` (Admin)

**Request:**
```typescript
interface BulkCreateReelsRequest {
  reels: CreateReelRequest[];   // Max: 100
}
```

**Response (201):**
```typescript
interface BulkCreateReelsResponse {
  created: number;
  failed: number;
  errors: Array<{
    index: number;
    error: string;
  }>;
}
```

---

## 5. Interactions

### 5.1 `POST /api/v1/interactions`

**Request:**
```typescript
interface RecordInteractionRequest {
  reel_id: string;                    // UUID
  interaction_type: InteractionType;
  watch_duration_ms?: number;         // Required for "view" type, Min: 0
  metadata?: Record<string, unknown>; // Optional extra context
}
```

**Response (201):**
```typescript
interface InteractionResponse {
  id: string;
  user_id: string;
  reel_id: string;
  interaction_type: InteractionType;
  watch_duration_ms: number | null;
  created_at: string;
}
```

### 5.2 `GET /api/v1/interactions/history`

**Query Parameters:**
```typescript
interface InteractionHistoryParams extends PaginationParams {
  interaction_type?: InteractionType;
  since?: string;   // ISO 8601 datetime
}
```

**Response (200):** `PaginatedResponse<InteractionWithReel>`

```typescript
interface InteractionWithReel extends InteractionResponse {
  reel: {
    id: string;
    title: string;
    category: ReelCategory;
    difficulty: Difficulty;
  };
}
```

---

## 6. Recommendations — Core Output Contract

### 6.1 `GET /api/v1/recommendations`

**Query Parameters:**
```typescript
interface RecommendationParams {
  limit?: number;    // Default: 5, Min: 1, Max: 10
}
```

**Response (200):**
```typescript
interface RecommendationListResponse {
  recommendations: RecommendationCard[];
  generated_at: string;   // ISO 8601
  user_interest_summary: InterestSummary[];
}
```

### 6.2 Recommendation Card — The 8 Required Fields

```typescript
/**
 * This is the CORE data contract. Every recommendation MUST include
 * all 8 fields. No field may be null or omitted.
 */
interface RecommendationCard {
  id: string;                          // UUID — for feedback tracking

  // --- 8 REQUIRED FIELDS ---

  /** 1. CURRENT REEL — The source reel that triggered this inference */
  current_reel: {
    id: string;
    title: string;
  };

  /** 2. INTEREST DETECTED — The broad tech interest inferred */
  interest_detected: string;           // e.g., "Software Engineering"

  /** 3. WHY — Why this interest was inferred from the user's behavior */
  interest_reason: string;             // Human-readable explanation

  /** 4. RECOMMENDED TECH REEL — The reel being recommended */
  recommended_reel: {
    id: string;
    title: string;
    description: string;
    source_url: string;
    tags: string[];
  };

  /** 5. CATEGORY — The tech category of the recommended reel */
  category: ReelCategory;

  /** 6. WHY THIS RECOMMENDATION — Why this specific reel was chosen */
  recommendation_reason: string;       // Human-readable explanation

  /** 7. DIFFICULTY — Difficulty level of the recommended content */
  difficulty: Difficulty;

  /** 8. CONFIDENCE — How confident the system is (0.0 – 1.0) */
  confidence: number;

  // --- Metadata ---
  status: RecommendationStatus;
  created_at: string;
}
```

### 6.3 Interest Summary (supplementary)

```typescript
interface InterestSummary {
  interest_label: string;    // e.g., "Software Engineering"
  confidence: number;        // 0.0 - 1.0
  source_reels: string[];   // Titles of reels that contributed
}
```

### 6.4 `POST /api/v1/recommendations/:id/feedback`

**Request:**
```typescript
interface RecommendationFeedbackRequest {
  action: "accepted" | "dismissed";
  reason?: string;    // Optional user feedback
}
```

**Response (200):**
```typescript
interface RecommendationFeedbackResponse {
  id: string;
  status: RecommendationStatus;
  updated_at: string;
}
```

---

## 7. Analytics

### 7.1 `GET /api/v1/analytics/interests`

**Response (200):**
```typescript
interface UserInterestsResponse {
  interests: Array<{
    label: string;
    confidence: number;
    reel_count: number;             // Number of interactions contributing
    top_interactions: Array<{
      reel_title: string;
      interaction_type: InteractionType;
    }>;
  }>;
  updated_at: string;
}
```

### 7.2 `GET /api/v1/analytics/dashboard`

**Response (200):**
```typescript
interface DashboardResponse {
  engagement: {
    total_interactions: number;
    interactions_by_type: Record<InteractionType, number>;
    daily_activity: Array<{
      date: string;     // YYYY-MM-DD
      count: number;
    }>;
  };
  recommendations: {
    total_generated: number;
    accepted: number;
    dismissed: number;
    acceptance_rate: number;    // 0.0 - 1.0
    by_category: Array<{
      category: ReelCategory;
      count: number;
      accepted: number;
    }>;
  };
  interests: {
    current: Array<{
      label: string;
      confidence: number;
    }>;
    category_distribution: Array<{
      category: ReelCategory;
      percentage: number;
    }>;
  };
}
```

### 7.3 `GET /api/v1/admin/analytics` (Admin)

**Response (200):**
```typescript
interface AdminAnalyticsResponse {
  users: {
    total: number;
    active_last_7d: number;
    by_role: Record<UserRole, number>;
  };
  reels: {
    total: number;
    by_category: Record<ReelCategory, number>;
    avg_quality_score: number;
    avg_hype_score: number;
  };
  interactions: {
    total: number;
    daily_trend: Array<{ date: string; count: number }>;
  };
  recommendations: {
    total: number;
    global_acceptance_rate: number;
  };
}
```

---

## 8. Admin

### 8.1 `GET /api/v1/admin/audit-logs`

**Query Parameters:**
```typescript
interface AuditLogParams extends PaginationParams {
  actor_id?: string;      // UUID
  action?: string;
  resource_type?: string;
  since?: string;         // ISO 8601
  until?: string;         // ISO 8601
}
```

**Response (200):** `PaginatedResponse<AuditLogEntry>`

```typescript
interface AuditLogEntry {
  id: number;
  actor_id: string;
  action: string;
  resource_type: string;
  resource_id: string;
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  ip_address: string;
  created_at: string;
}
```

---

## 9. Health Check

### 9.1 `GET /api/v1/health`

**Response (200):**
```typescript
interface HealthResponse {
  status: "healthy" | "degraded" | "unhealthy";
  version: string;
  timestamp: string;
  checks: {
    database: "ok" | "error";
    pgvector: "ok" | "error";
    ml_model: "loaded" | "loading" | "error";
  };
}
```

---

## 10. Pydantic ↔ TypeScript Mapping

| Pydantic Type | TypeScript Type | Notes |
|---------------|-----------------|-------|
| `uuid.UUID` | `string` | Serialized as string |
| `datetime` | `string` | ISO 8601 format |
| `float` | `number` | — |
| `int` | `number` | — |
| `str` | `string` | — |
| `list[str]` | `string[]` | — |
| `dict[str, Any]` | `Record<string, unknown>` | — |
| `Optional[T]` | `T \| null` | — |
| `Literal["a", "b"]` | `"a" \| "b"` | Union types |
