import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function ErrorRecommendation({ message, onRetry }) {
    return (_jsxs("div", { className: "card empty-state", role: "alert", "aria-live": "assertive", "data-testid": "error-recommendation", children: [_jsx("div", { "aria-hidden": "true", style: {
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    background: "rgba(239,68,68,.12)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.5rem",
                    border: "1px solid rgba(239,68,68,.25)",
                }, children: "\u26A0" }), _jsx("h2", { style: {
                    fontSize: "1rem",
                    fontWeight: 700,
                    color: "hsl(351,95%,71%)",
                    margin: 0,
                }, children: "Couldn't load recommendations" }), _jsx("p", { style: {
                    fontSize: "0.8125rem",
                    color: "var(--color-text-muted)",
                    lineHeight: 1.6,
                    maxWidth: "320px",
                    margin: 0,
                    fontFamily: "monospace",
                    wordBreak: "break-word",
                }, children: message }), onRetry && (_jsx("button", { className: "btn btn-ghost", onClick: onRetry, "aria-label": "Retry fetching recommendations", "data-testid": "retry-button", children: "Try again" }))] }));
}
