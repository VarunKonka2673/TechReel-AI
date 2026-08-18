/**
 * RecommendationCard — HERO component. Visual centrepiece of TechReel AI.
 *
 * Layout:
 *   ┌──────────────────────────────────────────────────────┐
 *   │ [Category] [Difficulty]            [ConfidenceArc]   │
 *   │                                                       │
 *   │ Recommended Reel Title                                │
 *   │ Description (muted, clamped to 3 lines)               │
 *   │                                                       │
 *   │ ── Why this recommendation ──                         │
 *   │ reasoning details (expandable)                        │
 *   │                                                       │
 *   │ From: current_reel · Interest detected + bar          │
 *   │                                                       │
 *   │ [Watch Reel ↗]   [Save]   [Dismiss]                  │
 *   └──────────────────────────────────────────────────────┘
 */

import type { RecommendationCard as RecommendationCardType } from "@/types";
import { CategoryBadge, DifficultyBadge } from "@/components/ui/Badge";
import { ConfidenceArc } from "@/components/ui/ConfidenceArc";


interface RecommendationCardProps {
  recommendation: RecommendationCardType;
  /** Notifies parent of status change so it can persist/update */
  onStatusChange?: (id: string, status: "accepted" | "dismissed") => void;
  /** Key change triggers the entrance animation via CSS class re-mount */
  animationKey?: string | number;
}

export function RecommendationCard({
  recommendation: rec,
  onStatusChange,
  animationKey,
}: RecommendationCardProps) {
  const {
    id,
    recommended_reel,
    current_reel,
    category,
    difficulty,
    confidence,
    interest_detected,
    interest_reason,
    recommendation_reason,
    status,
  } = rec;

  const isDismissed = status === "dismissed";
  const isAccepted  = status === "accepted";

  const handleSave = () => onStatusChange?.(id, "accepted");
  const handleDismiss = () => onStatusChange?.(id, "dismissed");

  return (
    <article
      key={animationKey}
      className="card-hero reco-card-animate"
      aria-label={`Recommendation: ${recommended_reel.title}`}
      data-testid="recommendation-card"
      style={{
        padding: "1.25rem",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
        opacity: isDismissed ? 0.5 : 1,
        transition: "opacity 0.3s ease, transform 0.3s ease",
      }}
    >

      {/* ── Header row: badges + confidence arc ────────────────────────── */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
          <CategoryBadge category={category} />
          <DifficultyBadge difficulty={difficulty} />
          {isAccepted && (
            <span
              className="chip"
              style={{ background: "rgba(52,211,153,.15)", color: "hsl(158,64%,55%)" }}
              aria-label="Saved"
            >
              ✓ Saved
            </span>
          )}
        </div>
        <div style={{ flexShrink: 0 }}>
          <ConfidenceArc value={confidence} size={72} />
        </div>
      </div>

      {/* ── Required Output Fields ────────────────────────────────────── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1.25rem",
          background: "rgba(255, 255, 255, 0.02)",
          borderRadius: "var(--radius-lg)",
          padding: "1.25rem",
          border: "1px solid rgba(255, 255, 255, 0.05)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <span className="data-label" style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>CURRENT REEL</span>
          <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-primary)" }}>{current_reel.title}</span>
        </div>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <span className="data-label" style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>RECOMMENDED TECH REEL</span>
          <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "hsl(224,94%,75%)" }}>{recommended_reel.title}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <span className="data-label" style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>INTEREST DETECTED</span>
          <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-primary)" }}>{interest_detected}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <span className="data-label" style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>CATEGORY</span>
          <span style={{ display: "inline-flex", alignItems: "center" }}>
            <CategoryBadge category={category} />
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <span className="data-label" style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>DIFFICULTY</span>
          <span style={{ display: "inline-flex", alignItems: "center" }}>
            <DifficultyBadge difficulty={difficulty} />
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          <span className="data-label" style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>CONFIDENCE</span>
          <span style={{ 
            fontSize: "0.875rem", 
            fontWeight: 600, 
            color: confidence >= 0.85 ? "hsl(158,64%,55%)" : confidence >= 0.5 ? "hsl(43,96%,56%)" : "hsl(351,90%,60%)" 
          }}>
            {confidence >= 0.85 ? "High" : confidence >= 0.5 ? "Medium" : "Low"} ({Math.round(confidence * 100)}%)
          </span>
        </div>

        <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: "0.25rem", borderTop: "1px solid rgba(255, 255, 255, 0.05)", paddingTop: "0.75rem" }}>
          <span className="data-label" style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>WHY (Evidence from Content)</span>
          <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", margin: 0, lineHeight: 1.5 }}>
            {interest_reason}
          </p>
        </div>

        <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: "0.25rem", borderTop: "1px solid rgba(255, 255, 255, 0.05)", paddingTop: "0.75rem" }}>
          <span className="data-label" style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>WHY THIS RECOMMENDATION (Connection to Interest)</span>
          <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", margin: 0, lineHeight: 1.5 }}>
            {recommendation_reason}
          </p>
        </div>
      </div>

      {/* Recommended reel description */}
      {recommended_reel.description && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
          <span className="data-label" style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>DESCRIPTION</span>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--color-text-secondary)",
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            {recommended_reel.description}
          </p>
        </div>
      )}

      {/* Recommended reel tags */}
      {recommended_reel.tags?.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
          {recommended_reel.tags.map((tag) => (
            <span
              key={tag}
              className="chip"
              style={{
                background: "rgba(255,255,255,0.04)",
                color: "var(--color-text-muted)",
                border: "1px solid rgba(255,255,255,0.06)",
                fontSize: "0.7rem",
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* ── Action buttons ─────────────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          gap: "0.625rem",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        {/* Primary CTA */}
        <a
          href={recommended_reel.source_url || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
          aria-label={`Watch ${recommended_reel.title} — opens in new tab`}
          data-testid="watch-reel-button"
          style={{ flex: "1 1 auto", minWidth: "120px" }}
        >
          Watch Reel
          <span aria-hidden="true" style={{ fontSize: "0.75rem" }}>↗</span>
        </a>

        {/* Save */}
        <button
          className="btn btn-ghost"
          onClick={handleSave}
          disabled={isAccepted || isDismissed}
          aria-label={isAccepted ? "Already saved" : "Save this recommendation"}
          aria-pressed={isAccepted}
          data-testid="save-button"
        >
          {isAccepted ? "✓ Saved" : "Save"}
        </button>

        {/* Dismiss */}
        <button
          className="btn btn-danger-ghost"
          onClick={handleDismiss}
          disabled={isDismissed}
          aria-label="Dismiss this recommendation"
          aria-pressed={isDismissed}
          data-testid="dismiss-button"
        >
          Dismiss
        </button>
      </div>
    </article>
  );
}
