/**
 * Skeleton — shimmer placeholder blocks for loading states.
 * Respects prefers-reduced-motion via CSS.
 */

interface SkeletonProps {
  width?: string;
  height?: string;
  borderRadius?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function Skeleton({
  width = "100%",
  height = "1rem",
  borderRadius,
  className = "",
  style,
}: SkeletonProps) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width,
        height,
        borderRadius,
        flexShrink: 0,
        ...style,
      }}
      role="status"
      aria-label="Loading…"
      aria-busy="true"
    />
  );
}

// ── Compound variants ────────────────────────────────────────────────────────

export function SkeletonText({
  lines = 2,
  lastLineWidth = "65%",
}: {
  lines?: number;
  lastLineWidth?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }} aria-label="Loading text…" role="status">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height="0.875rem"
          width={i === lines - 1 ? lastLineWidth : "100%"}
        />
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div
      className="card"
      style={{ padding: "1.75rem", display: "flex", flexDirection: "column", gap: "1.25rem" }}
      role="status"
      aria-label="Loading recommendation…"
    >
      {/* Header row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Skeleton width="80px" height="1.5rem" borderRadius="99px" />
          <Skeleton width="70px" height="1.5rem" borderRadius="99px" />
        </div>
        <Skeleton width="72px" height="72px" borderRadius="50%" />
      </div>
      {/* Title */}
      <Skeleton width="70%" height="1.5rem" />
      {/* Description */}
      <SkeletonText lines={3} lastLineWidth="50%" />
      {/* Divider row */}
      <Skeleton width="100%" height="1px" style={{ opacity: 0.4 }} />
      {/* Interest + bar */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <Skeleton width="120px" height="0.75rem" />
        <Skeleton width="100%" height="6px" borderRadius="99px" />
      </div>
      {/* Actions */}
      <div style={{ display: "flex", gap: "0.75rem" }}>
        <Skeleton width="110px" height="2.25rem" borderRadius="0.625rem" />
        <Skeleton width="70px" height="2.25rem" borderRadius="0.625rem" />
        <Skeleton width="70px" height="2.25rem" borderRadius="0.625rem" />
      </div>
    </div>
  );
}
