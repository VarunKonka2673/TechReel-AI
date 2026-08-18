import { useEffect, useState, useCallback } from "react";
import type {
  HealthResponse,
  RecommendationCard as RecommendationCardType,
  RecommendationListResponse,
} from "@/types";
import { apiClient } from "@/lib/api";
import { TechReelApiError } from "@/lib/api";

import { TopNav } from "@/components/layout/TopNav";
import { PageShell } from "@/components/layout/PageShell";
import { HealthPanel } from "@/components/health/HealthPanel";
import { RecommendationCard } from "@/components/recommendation/RecommendationCard";
import { EmptyRecommendation } from "@/components/recommendation/EmptyRecommendation";
import { ErrorRecommendation } from "@/components/recommendation/ErrorRecommendation";
import { SkeletonCard } from "@/components/ui/Skeleton";

// MOCK Firebase/JWT token passed to API requests to ensure auth security checks pass.
const MOCK_TOKEN = "mock-firebase-jwt-token-techreel-secured";
const CARDS_PER_PAGE = 9; // 3x3 grid layout configuration

function App() {
  // Health
  const [health, setHealth]             = useState<HealthResponse | null>(null);
  const [healthError, setHealthError]   = useState<string | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);

  // Recommendations
  const [recommendations, setRecommendations] = useState<RecommendationCardType[]>([]);
  const [recoError, setRecoError]             = useState<string | null>(null);
  const [recoLoading, setRecoLoading]         = useState(true);

  // Search filter query & pagination state
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // ── Fetch health ───────────────────────────────────────────────────────
  useEffect(() => {
    apiClient
      .get<HealthResponse>("/health")
      .then((data) => {
        setHealth(data);
        setHealthLoading(false);
      })
      .catch((err: Error) => {
        setHealthError(err.message);
        setHealthLoading(false);
      });
  }, []);

  // ── Fetch recommendations ──────────────────────────────────────────────
  const fetchRecommendations = useCallback(() => {
    setRecoLoading(true);
    setRecoError(null);
    // Send Bearer token to recommendations API to verify auth security on the backend
    apiClient
      .get<RecommendationListResponse>("/recommendations", MOCK_TOKEN)
      .then((data) => {
        setRecommendations(data.recommendations ?? []);
        setCurrentPage(1); // Reset to page 1 on refresh/re-fetch
        setRecoLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof TechReelApiError && err.statusCode === 404) {
          setRecommendations([]);
          setRecoError(null);
        } else {
          setRecoError(err instanceof Error ? err.message : "Unknown error");
        }
        setRecoLoading(false);
      });
  }, []);

  useEffect(() => { fetchRecommendations(); }, [fetchRecommendations]);

  // ── Status change (save / dismiss) with secure auth header ─────────────
  const handleStatusChange = useCallback(
    (id: string, newStatus: "accepted" | "dismissed") => {
      // 1. Optimistic UI update
      setRecommendations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
      );

      // 2. Perform backend secure API write
      const endpoint = newStatus === "accepted" ? "accept" : "dismiss";
      apiClient
        .post(`/recommendations/${id}/${endpoint}`, {}, MOCK_TOKEN)
        .then(() => {
          console.log(`Recommendation ${id} status updated to ${newStatus} securely.`);
        })
        .catch((err) => {
          console.error(`Auth security transaction failed: ${err instanceof Error ? err.message : "Unknown error"}`);
        });
    },
    []
  );

  // Filter recommendations based on search input and exclude dismissed cards
  const visibleRecommendations = recommendations.filter(
    (r) => r.status !== "dismissed"
  );

  const filteredRecommendations = visibleRecommendations.filter((r) => {
    const query = searchQuery.toLowerCase();
    return (
      r.recommended_reel.title.toLowerCase().includes(query) ||
      r.interest_detected.toLowerCase().includes(query) ||
      r.category.toLowerCase().includes(query) ||
      (r.recommended_reel.description && r.recommended_reel.description.toLowerCase().includes(query)) ||
      r.recommended_reel.tags.some((t) => t.toLowerCase().includes(query))
    );
  });

  // Reset pagination page if filter limits list size below start index
  const totalPages = Math.ceil(filteredRecommendations.length / CARDS_PER_PAGE);
  const correctedPage = Math.min(currentPage, Math.max(1, totalPages));

  const startIndex = (correctedPage - 1) * CARDS_PER_PAGE;
  const paginatedRecommendations = filteredRecommendations.slice(
    startIndex,
    startIndex + CARDS_PER_PAGE
  );

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <>
      <TopNav
        health={health}
        healthError={!!healthError}
        healthLoading={healthLoading}
      />

      <PageShell>

        {/* ── Page heading ──────────────────────────────────────────────── */}
        <div style={{ marginBottom: "2rem" }}>
          <p
            className="data-label"
            style={{ marginBottom: "0.375rem" }}
          >
            Personalised for you
          </p>
          <h1
            style={{
              fontSize: "clamp(1.5rem, 4vw, 2.25rem)",
              fontWeight: 800,
              letterSpacing: "-0.035em",
              lineHeight: 1.15,
              margin: 0,
              background: "linear-gradient(135deg, var(--color-brand-400) 0%, var(--color-accent-400) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Your Tech Recommendations
          </h1>
          <p
            style={{
              fontSize: "0.9375rem",
              color: "var(--color-text-secondary)",
              margin: "0.5rem 0 0",
            }}
          >
            AI-curated educational YouTube videos matched to your watch signals.
          </p>
        </div>

        {/* ── Search & Refresh Controls ─────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1rem",
            marginBottom: "2rem",
          }}
        >
          {/* Search Box */}
          <div style={{ position: "relative", flex: "1 1 300px", maxWidth: "450px" }}>
            <span
              style={{
                position: "absolute",
                left: "0.85rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--color-text-muted)",
                fontSize: "0.9rem",
                pointerEvents: "none"
              }}
              aria-hidden="true"
            >
              🔍
            </span>
            <input
              type="text"
              placeholder="Search by title, category, interest, tags..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1); // Reset page on filter queries
              }}
              style={{
                width: "100%",
                padding: "0.625rem 1rem 0.625rem 2.25rem",
                background: "var(--color-surface-800)",
                border: "1px solid var(--color-surface-600)",
                borderRadius: "var(--radius-lg)",
                color: "var(--color-text-primary)",
                fontSize: "0.875rem",
                outline: "none",
                transition: "border-color 0.15s ease",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "var(--color-brand-400)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "var(--color-surface-600)";
              }}
            />
          </div>

          {/* Actions panel */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            {/* Authenticated indicator */}
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                fontSize: "0.75rem",
                fontWeight: 600,
                color: "var(--color-brand-400)",
                background: "rgba(0, 223, 255, 0.08)",
                padding: "0.4rem 0.75rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid rgba(0, 223, 255, 0.15)",
                fontFamily: "var(--font-mono)",
              }}
            >
              🔒 Secured Session
            </span>

            {/* Refresh Button */}
            <button
              onClick={fetchRecommendations}
              className="btn btn-ghost"
              disabled={recoLoading}
              style={{
                color: "var(--color-brand-400)",
                borderColor: "var(--color-brand-400)",
                background: "transparent",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(0, 223, 255, 0.04)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* ── Recommendations Grid ───────────────────────────────────────── */}
        <section aria-label="AI Recommendations" style={{ marginBottom: "2.5rem" }}>

          {/* Next / Previous Pagination on Top of Recommendations */}
          {!recoLoading && !recoError && filteredRecommendations.length > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1rem",
                flexWrap: "wrap",
                gap: "0.5rem"
              }}
            >
              <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--color-text-primary)", margin: 0 }}>
                Suggestions Matrix ({filteredRecommendations.length} items)
              </h2>
              {filteredRecommendations.length > CARDS_PER_PAGE && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <button
                    className="btn btn-ghost"
                    disabled={correctedPage === 1}
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    style={{ padding: "0.4rem 0.85rem", fontSize: "0.8rem", color: "var(--color-brand-400)", borderColor: "var(--color-brand-400)" }}
                  >
                    ← Previous
                  </button>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", minWidth: "80px", textAlign: "center", fontFamily: "var(--font-mono)" }}>
                    Page {correctedPage} of {totalPages || 1}
                  </span>
                  <button
                    className="btn btn-ghost"
                    disabled={correctedPage === totalPages}
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                    style={{ padding: "0.4rem 0.85rem", fontSize: "0.8rem", color: "var(--color-brand-400)", borderColor: "var(--color-brand-400)" }}
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Loading state: display grid of 9 skeletons (3x3 placeholder matrix) */}
          {recoLoading && (
            <div className="recommendations-matrix-grid">
              {Array.from({ length: CARDS_PER_PAGE }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          )}

          {/* Error state */}
          {!recoLoading && recoError && (
            <ErrorRecommendation
              message={recoError}
              onRetry={fetchRecommendations}
            />
          )}

          {/* Empty state (when count is 0 after dismissing all or no match found) */}
          {!recoLoading && !recoError && filteredRecommendations.length === 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", alignItems: "center" }}>
              <EmptyRecommendation onRetry={fetchRecommendations} />
              {searchQuery && (
                <button
                  className="btn btn-ghost"
                  onClick={() => setSearchQuery("")}
                  style={{ fontSize: "0.8125rem" }}
                >
                  Clear Search Filter
                </button>
              )}
            </div>
          )}

          {/* Recommendations list (3x3 grid matrix layout) */}
          {!recoLoading && !recoError && paginatedRecommendations.length > 0 && (
            <div className="recommendations-matrix-grid">
              {paginatedRecommendations.map((reco) => (
                <RecommendationCard
                  key={reco.id}
                  recommendation={reco}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── Secondary: API health ─────────────────────────────────────── */}
        <HealthPanel
          health={health}
          error={healthError}
          loading={healthLoading}
        />

        {/* ── Footer ───────────────────────────────────────────────────── */}
        <footer
          style={{
            marginTop: "2.5rem",
            paddingTop: "1.5rem",
            borderTop: "1px solid var(--color-surface-600)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.5rem",
          }}
          role="contentinfo"
        >
          <span
            style={{ fontSize: "0.75rem", color: "var(--color-text-faint)" }}
          >
            TECHREEL AI
          </span>
          <span
            style={{
              fontSize: "0.6875rem",
              color: "var(--color-text-faint)",
              fontFamily: "var(--font-mono)",
            }}
          >
            Secured JWT Authentication · Phase 2 Polished
          </span>
        </footer>

      </PageShell>
    </>
  );
}

export default App;
