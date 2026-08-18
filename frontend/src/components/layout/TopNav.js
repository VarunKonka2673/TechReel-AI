import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { StatusDot } from "@/components/ui/StatusDot";
export function TopNav({ health, healthError, healthLoading }) {
    const status = healthLoading ? "loading" : healthError ? "error" : health?.status === "ok" ? "ok" : "error";
    return (_jsxs("header", { className: "topnav", role: "banner", "data-testid": "topnav", children: [_jsxs("a", { href: "/", "aria-label": "TECHREEL AI \u2014 home", style: { display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }, children: [_jsx("span", { "aria-hidden": "true", style: {
                            width: 28,
                            height: 28,
                            borderRadius: "8px",
                            background: "linear-gradient(135deg, hsl(224,94%,67%), hsl(263,91%,77%))",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.875rem",
                            flexShrink: 0,
                        }, children: "\u25B6" }), _jsx("span", { style: {
                            fontWeight: 800,
                            fontSize: "1rem",
                            letterSpacing: "-0.02em",
                            background: "linear-gradient(135deg, hsl(224,94%,75%), hsl(263,91%,82%))",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            backgroundClip: "text",
                        }, children: "TECHREEL AI" })] }), _jsxs("div", { style: { marginLeft: "auto", display: "flex", alignItems: "center", gap: "0.75rem" }, children: [health && (_jsxs("span", { style: {
                            fontSize: "0.6875rem",
                            color: "var(--color-text-muted)",
                            fontFamily: "monospace",
                            letterSpacing: "0.02em",
                        }, "aria-label": `API version ${health.version}`, children: ["v", health.version] })), _jsx(StatusDot, { status: status, showLabel: false })] })] }));
}
