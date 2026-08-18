/**
 * ErrorRecommendation — shown when fetching recommendations fails.
 */

interface ErrorRecommendationProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorRecommendation({ message, onRetry }: ErrorRecommendationProps) {
  return (
    <div
      className="card empty-state"
      role="alert"
      aria-live="assertive"
      data-testid="error-recommendation"
    >
      {/* Error icon */}
      <div
        aria-hidden="true"
        style={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "rgba(239,68,68,.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.5rem",
          border: "1px solid rgba(239,68,68,.25)",
        }}
      >
        ⚠
      </div>

      <h2
        style={{
          fontSize: "1rem",
          fontWeight: 700,
          color: "hsl(351,95%,71%)",
          margin: 0,
        }}
      >
        Couldn't load recommendations
      </h2>

      <p
        style={{
          fontSize: "0.8125rem",
          color: "var(--color-text-muted)",
          lineHeight: 1.6,
          maxWidth: "320px",
          margin: 0,
          fontFamily: "monospace",
          wordBreak: "break-word",
        }}
      >
        {message}
      </p>

      {onRetry && (
        <button
          className="btn btn-ghost"
          onClick={onRetry}
          aria-label="Retry fetching recommendations"
          data-testid="retry-button"
        >
          Try again
        </button>
      )}
    </div>
  );
}
