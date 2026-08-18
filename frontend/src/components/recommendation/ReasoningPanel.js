import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function ReasoningPanel({ recommendationReason, interestReason }) {
    return (_jsxs("details", { style: {
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--color-surface-600)",
            overflow: "hidden",
        }, children: [_jsxs("summary", { style: {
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
                }, onMouseEnter: (e) => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                    e.currentTarget.style.color = "var(--color-text-primary)";
                }, onMouseLeave: (e) => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.02)";
                    e.currentTarget.style.color = "var(--color-text-secondary)";
                }, children: [_jsx("span", { "aria-hidden": "true", style: {
                            fontSize: "0.6rem",
                            transition: "transform 0.2s ease",
                        }, className: "details-marker", children: "\u25B6" }), _jsx("span", { "aria-hidden": "true", style: { fontSize: "0.875rem" }, children: "\uD83E\uDDE0" }), "Why this recommendation"] }), _jsxs("div", { className: "reasoning-body", style: {
                    padding: "0.875rem 1rem 1rem",
                    borderTop: "1px solid var(--color-surface-600)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                }, children: [_jsxs("div", { children: [_jsx("p", { className: "data-label", style: { marginBottom: "0.375rem" }, children: "Recommendation rationale" }), _jsx("p", { style: {
                                    fontSize: "0.875rem",
                                    color: "var(--color-text-secondary)",
                                    lineHeight: 1.65,
                                    margin: 0,
                                }, children: recommendationReason })] }), _jsxs("div", { children: [_jsx("p", { className: "data-label", style: { marginBottom: "0.375rem" }, children: "Interest signal" }), _jsx("p", { style: {
                                    fontSize: "0.875rem",
                                    color: "var(--color-text-secondary)",
                                    lineHeight: 1.65,
                                    margin: 0,
                                }, children: interestReason })] })] }), _jsx("style", { children: `
        details[open] .details-marker { transform: rotate(90deg); }
      ` })] }));
}
