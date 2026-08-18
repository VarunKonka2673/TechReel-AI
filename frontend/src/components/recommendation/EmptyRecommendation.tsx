/**
 * EmptyRecommendation — shown when no recommendations are available.
 */

interface EmptyRecommendationProps {
  onRetry?: () => void;
}

export function EmptyRecommendation({ onRetry }: EmptyRecommendationProps) {
  return (
    <div
      className="card empty-state"
      role="status"
      aria-live="polite"
      data-testid="empty-recommendation"
    >
      {/* Illustration */}
      <div
        aria-hidden="true"
        style={{
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: "linear-gradient(135deg, rgba(96,144,250,.15), rgba(167,139,250,.12))",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.75rem",
          border: "1px solid rgba(96,144,250,.2)",
        }}
      >
        🎯
      </div>

      {/* Heading */}
      <h2
        style={{
          fontSize: "1.0625rem",
          fontWeight: 700,
          color: "var(--color-text-primary)",
          letterSpacing: "-0.01em",
          margin: 0,
        }}
      >
        No recommendations yet
      </h2>

      {/* Description */}
      <p
        style={{
          fontSize: "0.875rem",
          color: "var(--color-text-muted)",
          lineHeight: 1.65,
          maxWidth: "340px",
          margin: 0,
        }}
      >
        Watch a tech reel to let the AI learn your interests. Personalised recommendations appear here as you explore.
      </p>

      {/* Phase indicator */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.4rem",
          padding: "0.375rem 0.75rem",
          borderRadius: "99px",
          background: "rgba(96,144,250,.1)",
          border: "1px solid rgba(96,144,250,.2)",
          fontSize: "0.75rem",
          color: "var(--color-brand-400, #6090fa)",
          fontWeight: 500,
        }}
      >
        <span aria-hidden="true">⚙</span>
        ML Pipeline — Phase 3
      </div>

      {onRetry && (
        <button
          className="btn btn-ghost"
          onClick={onRetry}
          aria-label="Retry fetching recommendations"
        >
          Retry
        </button>
      )}
    </div>
  );
}
