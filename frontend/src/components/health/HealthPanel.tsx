/**
 * HealthPanel — Compact API status panel. Accessible <dl> for key-value pairs.
 * Shows skeleton loading, clean error state, and success state.
 */

import type { HealthResponse } from "@/types";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusDot } from "@/components/ui/StatusDot";

interface HealthPanelProps {
  health: HealthResponse | null;
  error: string | null;
  loading: boolean;
}

export function HealthPanel({ health, error, loading }: HealthPanelProps) {
  return (
    <section
      aria-label="API health status"
      style={{
        background: "rgba(14,17,32,0.5)",
        borderRadius: "var(--radius-lg)",
        border: "1px solid rgba(99,144,250,0.12)",
        padding: "1rem 1.25rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
      }}
      data-testid="health-panel"
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <StatusDot
          status={loading ? "loading" : error ? "error" : health?.status === "ok" ? "ok" : "error"}
        />
        <span className="data-label">API Status</span>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}
          role="status"
          aria-label="Loading API status…"
        >
          <Skeleton width="60%" height="0.75rem" />
          <Skeleton width="40%" height="0.75rem" />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <p
          role="alert"
          style={{
            fontSize: "0.8125rem",
            color: "hsl(351,90%,60%)",
            margin: 0,
          }}
        >
          Backend unreachable — start the FastAPI server
        </p>
      )}

      {/* Success: accessible definition list */}
      {!loading && health && (
        <dl
          style={{
            display: "grid",
            gridTemplateColumns: "auto 1fr",
            columnGap: "1.5rem",
            rowGap: "0.25rem",
            margin: 0,
          }}
        >
          <HealthRow label="Status"  value={health.status}  ok={health.status === "ok"} />
          <HealthRow label="Service" value={health.service} />
          <HealthRow label="Version" value={health.version} />
        </dl>
      )}
    </section>
  );
}

function HealthRow({
  label,
  value,
  ok,
}: {
  label: string;
  value: string;
  ok?: boolean;
}) {
  const color =
    ok !== undefined
      ? ok
        ? "hsl(158,64%,55%)"
        : "hsl(351,90%,60%)"
      : "var(--color-text-primary)";

  return (
    <>
      <dt
        style={{
          fontSize: "0.75rem",
          color: "var(--color-text-muted)",
          fontWeight: 500,
        }}
      >
        {label}
      </dt>
      <dd
        style={{
          fontSize: "0.8125rem",
          fontWeight: 600,
          color,
          margin: 0,
          fontFamily: label === "Version" ? "monospace" : undefined,
        }}
      >
        {ok !== undefined && (
          <span aria-hidden="true">{ok ? "✓ " : "✗ "}</span>
        )}
        {value}
      </dd>
    </>
  );
}
