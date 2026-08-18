/**
 * StatusDot — pulsing coloured dot with accessible label.
 * Communicates API health status visually.
 */

type DotStatus = "ok" | "error" | "loading";

const STATUS_STYLES: Record<DotStatus, { color: string; label: string }> = {
  ok:      { color: "hsl(158,64%,55%)",  label: "Online" },
  error:   { color: "hsl(351,90%,60%)",  label: "Offline" },
  loading: { color: "hsl(43,96%,56%)",   label: "Connecting…" },
};

interface StatusDotProps {
  status: DotStatus;
  size?: number;
  showLabel?: boolean;
}

export function StatusDot({ status, size = 8, showLabel = false }: StatusDotProps) {
  const { color, label } = STATUS_STYLES[status];
  return (
    <span
      style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
      aria-label={`API status: ${label}`}
      title={label}
    >
      <span
        className={status !== "loading" ? "status-dot-pulse" : undefined}
        style={{
          display: "inline-block",
          width: size,
          height: size,
          borderRadius: "50%",
          background: color,
          color,
          flexShrink: 0,
        }}
        role="img"
        aria-hidden="true"
      />
      {showLabel && (
        <span style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>
          {label}
        </span>
      )}
    </span>
  );
}
