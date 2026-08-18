/**
 * TECHREEL AI — TypeScript Type Definitions
 * Mirrors DATA_CONTRACTS.md exactly.
 * Generated from Pydantic schemas — keep in sync.
 */

// ── Enums ──────────────────────────────────────────────────────────────────

export type UserRole = "student" | "admin" | "demo";

export type InteractionType = "view" | "like" | "skip" | "share" | "save";

export type Difficulty = "beginner" | "intermediate" | "advanced";

export type RecommendationStatus = "pending" | "accepted" | "dismissed";

export type ReelCategory =
  | "AI"
  | "DSA"
  | "Java"
  | "HLD"
  | "Cybersecurity"
  | "Cloud"
  | "Hardware"
  | "Career"
  | "Other"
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
  | "general_tech"
  | string;

// ── Common ──────────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

// ── Auth ────────────────────────────────────────────────────────────────────

export interface AuthVerifyResponse {
  user: {
    id: string;
    firebase_uid: string;
    email: string;
    display_name: string;
    role: UserRole;
    created_at: string;
  };
  is_new_user: boolean;
}

// ── User ────────────────────────────────────────────────────────────────────

export interface UserProfile {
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

// ── Reel ────────────────────────────────────────────────────────────────────

export interface Reel {
  id: string;
  title: string;
  description: string;
  tags: string[];
  category: ReelCategory;
  difficulty: Difficulty;
  source_url: string;
  quality_score: number;
  hype_score: number;
  is_active: boolean;
  created_at: string;
}

// ── Interaction ─────────────────────────────────────────────────────────────

export interface InteractionResponse {
  id: string;
  user_id: string;
  reel_id: string;
  interaction_type: InteractionType;
  watch_duration_ms: number | null;
  created_at: string;
}

// ── Recommendation — Core 8-field contract ──────────────────────────────────

/**
 * The CORE output contract. All 8 fields MUST be present.
 * See DATA_CONTRACTS.md §6.2 for authoritative definition.
 */
export interface RecommendationCard {
  id: string;

  // 1. Current Reel
  current_reel: { id: string; title: string };
  // 2. Interest Detected
  interest_detected: string;
  // 3. Why (interest reason)
  interest_reason: string;
  // 4. Recommended Tech Reel
  recommended_reel: {
    id: string;
    title: string;
    description: string;
    source_url: string;
    tags: string[];
  };
  // 5. Category
  category: ReelCategory;
  // 6. Why This Recommendation
  recommendation_reason: string;
  // 7. Difficulty
  difficulty: Difficulty;
  // 8. Confidence
  confidence: number;

  status: RecommendationStatus;
  created_at: string;
}

export interface InterestSummary {
  interest_label: string;
  confidence: number;
  source_reels: string[];
}

export interface RecommendationListResponse {
  recommendations: RecommendationCard[];
  generated_at: string;
  user_interest_summary: InterestSummary[];
}

// ── Health ──────────────────────────────────────────────────────────────────

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
}
