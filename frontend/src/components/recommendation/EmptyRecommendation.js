import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function EmptyRecommendation({ onRetry }) {
    return (_jsxs("div", { className: "card empty-state", role: "status", "aria-live": "polite", "data-testid": "empty-recommendation", children: [_jsx("div", { "aria-hidden": "true", style: {
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, rgba(96,144,250,.15), rgba(167,139,250,.12))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.75rem",
                    border: "1px solid rgba(96,144,250,.2)",
                }, children: "\uD83C\uDFAF" }), _jsx("h2", { style: {
                    fontSize: "1.0625rem",
                    fontWeight: 700,
                    color: "var(--color-text-primary)",
                    letterSpacing: "-0.01em",
                    margin: 0,
                }, children: "No recommendations yet" }), _jsx("p", { style: {
                    fontSize: "0.875rem",
                    color: "var(--color-text-muted)",
                    lineHeight: 1.65,
                    maxWidth: "340px",
                    margin: 0,
                }, children: "Watch a tech reel to let the AI learn your interests. Personalised recommendations appear here as you explore." }), _jsxs("div", { style: {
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
                }, children: [_jsx("span", { "aria-hidden": "true", children: "\u2699" }), "ML Pipeline \u2014 Phase 3"] }), onRetry && (_jsx("button", { className: "btn btn-ghost", onClick: onRetry, "aria-label": "Retry fetching recommendations", children: "Retry" }))] }));
}
