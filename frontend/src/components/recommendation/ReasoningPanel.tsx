/**
 * ReasoningPanel — Expandable section that shows the AI's reasoning.
 * Uses native <details>/<summary> for accessibility + CSS height animation.
 */

interface ReasoningPanelProps {
  recommendationReason: string;
  interestReason: string;
}

export function ReasoningPanel({ recommendationReason, interestReason }: ReasoningPanelProps) {
  return (
    <details
      style={{
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--color-surface-600)",
        overflow: "hidden",
      }}
    >
      <summary
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.75rem 1rem",
          cursor: "pointer",
          userSelect: "none",
          fontSize: "0.8125rem",
          fontWeight: 600,
          color: "var(--color-text-secondary)",
          listStyle: "none",
          background: "rgba(255,255,255,0.02)",
          transition: "background 0.15s ease, color 0.15s ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
          (e.currentTarget as HTMLElement).style.color = "var(--color-text-primary)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)";
          (e.currentTarget as HTMLElement).style.color = "var(--color-text-secondary)";
        }}
      >
        {/* Custom marker */}
        <span
          aria-hidden="true"
          style={{
            fontSize: "0.6rem",
            transition: "transform 0.2s ease",
          }}
          className="details-marker"
        >
          ▶
        </span>
        <span aria-hidden="true" style={{ fontSize: "0.875rem" }}>🧠</span>
        Why this recommendation
      </summary>

      <div
        className="reasoning-body"
        style={{
          padding: "0.875rem 1rem 1rem",
          borderTop: "1px solid var(--color-surface-600)",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        {/* Recommendation reason */}
        <div>
          <p
            className="data-label"
            style={{ marginBottom: "0.375rem" }}
          >
            Recommendation rationale
          </p>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--color-text-secondary)",
              lineHeight: 1.65,
              margin: 0,
            }}
          >
            {recommendationReason}
          </p>
        </div>

        {/* Interest reason */}
        <div>
          <p
            className="data-label"
            style={{ marginBottom: "0.375rem" }}
          >
            Interest signal
          </p>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--color-text-secondary)",
              lineHeight: 1.65,
              margin: 0,
            }}
          >
            {interestReason}
          </p>
        </div>
      </div>

      <style>{`
        details[open] .details-marker { transform: rotate(90deg); }
      `}</style>
    </details>
  );
}
