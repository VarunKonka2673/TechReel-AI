/**
 * TopNav — Sticky navigation bar.
 * Left: TECHREEL AI wordmark. Right: API status dot + version label.
 */

import type { HealthResponse } from "@/types";
import { StatusDot } from "@/components/ui/StatusDot";

interface TopNavProps {
  health: HealthResponse | null;
  healthError: boolean;
  healthLoading: boolean;
}

export function TopNav({ health, healthError, healthLoading }: TopNavProps) {
  const status = healthLoading ? "loading" : healthError ? "error" : health?.status === "ok" ? "ok" : "error";

  return (
    <header className="topnav" role="banner" data-testid="topnav">
      {/* Wordmark */}
      <a
        href="/"
        aria-label="TECHREEL AI — home"
        style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}
      >
        {/* Icon glyph */}
        <span
          aria-hidden="true"
          style={{
            width: 28,
            height: 28,
            borderRadius: "8px",
            background: "linear-gradient(135deg, hsl(224,94%,67%), hsl(263,91%,77%))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.875rem",
            flexShrink: 0,
          }}
        >
          ▶
        </span>
        <span
          style={{
            fontWeight: 800,
            fontSize: "1rem",
            letterSpacing: "-0.02em",
            background: "linear-gradient(135deg, hsl(224,94%,75%), hsl(263,91%,82%))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          TECHREEL AI
        </span>
      </a>

      {/* Right side */}
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "0.75rem" }}>
        {health && (
          <span
            style={{
              fontSize: "0.6875rem",
              color: "var(--color-text-muted)",
              fontFamily: "monospace",
              letterSpacing: "0.02em",
            }}
            aria-label={`API version ${health.version}`}
          >
            v{health.version}
          </span>
        )}
        <StatusDot status={status} showLabel={false} />
      </div>
    </header>
  );
}
