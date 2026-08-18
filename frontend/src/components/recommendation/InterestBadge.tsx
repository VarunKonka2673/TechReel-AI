/**
 * InterestBadge — Shows detected interest label with animated confidence bar.
 * Confidence bar fills from 0 → value on mount using CSS animation.
 */

interface InterestBadgeProps {
  interestLabel: string;
  /** 0.0 – 1.0 */
  confidence: number;
  interestReason?: string;
}

export function InterestBadge({ interestLabel, confidence, interestReason }: InterestBadgeProps) {
  const pct = Math.round(Math.max(0, Math.min(1, confidence)) * 100);

  const barColor =
    pct >= 70
      ? "linear-gradient(90deg, hsl(158,64%,55%), hsl(160,84%,39%))"
      : pct >= 40
        ? "linear-gradient(90deg, hsl(43,96%,56%), hsl(38,92%,50%))"
        : "linear-gradient(90deg, hsl(351,90%,60%), hsl(351,80%,50%))";

  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}
      aria-label={`Detected interest: ${interestLabel}, confidence ${pct}%`}
    >
      {/* Label row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <span
            aria-hidden="true"
            style={{ fontSize: "0.625rem", color: "var(--color-text-muted)" }}
          >
            ⚡
          </span>
          <span
            className="data-label"
            style={{ fontSize: "0.6875rem" }}
          >
            Interest detected
          </span>
        </div>
        <span
          style={{
            fontSize: "0.75rem",
            fontWeight: 600,
            color: "var(--color-text-secondary)",
          }}
        >
          {pct}%
        </span>
      </div>

      {/* Interest name */}
      <span
        style={{
          fontSize: "0.875rem",
          fontWeight: 600,
          color: "var(--color-text-primary)",
          letterSpacing: "-0.01em",
        }}
      >
        {interestLabel}
      </span>

      {/* Progress bar */}
      <div
        style={{
          height: "5px",
          borderRadius: "99px",
          background: "rgba(255,255,255,0.06)",
          overflow: "hidden",
        }}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Confidence: ${pct}%`}
      >
        <div
          className="confidence-bar-fill"
          style={{
            height: "100%",
            width: `${pct}%`,
            borderRadius: "99px",
            background: barColor,
          }}
        />
      </div>

      {/* Optional reason */}
      {interestReason && (
        <p
          style={{
            fontSize: "0.8125rem",
            color: "var(--color-text-muted)",
            lineHeight: 1.5,
            margin: 0,
          }}
        >
          {interestReason}
        </p>
      )}
    </div>
  );
}
