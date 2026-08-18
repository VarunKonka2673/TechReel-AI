import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CategoryBadge, DifficultyBadge } from "@/components/ui/Badge";
import { ConfidenceArc } from "@/components/ui/ConfidenceArc";
export function RecommendationCard({ recommendation: rec, onStatusChange, animationKey, }) {
    const { id, recommended_reel, current_reel, category, difficulty, confidence, interest_detected, interest_reason, recommendation_reason, status, } = rec;
    const isDismissed = status === "dismissed";
    const isAccepted = status === "accepted";
    const handleSave = () => onStatusChange?.(id, "accepted");
    const handleDismiss = () => onStatusChange?.(id, "dismissed");
    return (_jsxs("article", { className: "card-hero reco-card-animate", "aria-label": `Recommendation: ${recommended_reel.title}`, "data-testid": "recommendation-card", style: {
            padding: "1.25rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            opacity: isDismissed ? 0.5 : 1,
            transition: "opacity 0.3s ease, transform 0.3s ease",
        }, children: [_jsxs("div", { style: {
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "1rem",
                }, children: [_jsxs("div", { style: { display: "flex", flexWrap: "wrap", gap: "0.4rem" }, children: [_jsx(CategoryBadge, { category: category }), _jsx(DifficultyBadge, { difficulty: difficulty }), isAccepted && (_jsx("span", { className: "chip", style: { background: "rgba(52,211,153,.15)", color: "hsl(158,64%,55%)" }, "aria-label": "Saved", children: "\u2713 Saved" }))] }), _jsx("div", { style: { flexShrink: 0 }, children: _jsx(ConfidenceArc, { value: confidence, size: 72 }) })] }), _jsxs("div", { style: {
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "1.25rem",
                    background: "rgba(255, 255, 255, 0.02)",
                    borderRadius: "var(--radius-lg)",
                    padding: "1.25rem",
                    border: "1px solid rgba(255, 255, 255, 0.05)",
                }, children: [_jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "0.25rem" }, children: [_jsx("span", { className: "data-label", style: { fontSize: "0.7rem", color: "var(--color-text-muted)" }, children: "CURRENT REEL" }), _jsx("span", { style: { fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-primary)" }, children: current_reel.title })] }), _jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "0.25rem" }, children: [_jsx("span", { className: "data-label", style: { fontSize: "0.7rem", color: "var(--color-text-muted)" }, children: "RECOMMENDED TECH REEL" }), _jsx("span", { style: { fontSize: "0.9rem", fontWeight: 700, color: "hsl(224,94%,75%)" }, children: recommended_reel.title })] }), _jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "0.25rem" }, children: [_jsx("span", { className: "data-label", style: { fontSize: "0.7rem", color: "var(--color-text-muted)" }, children: "INTEREST DETECTED" }), _jsx("span", { style: { fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-primary)" }, children: interest_detected })] }), _jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "0.25rem" }, children: [_jsx("span", { className: "data-label", style: { fontSize: "0.7rem", color: "var(--color-text-muted)" }, children: "CATEGORY" }), _jsx("span", { style: { display: "inline-flex", alignItems: "center" }, children: _jsx(CategoryBadge, { category: category }) })] }), _jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "0.25rem" }, children: [_jsx("span", { className: "data-label", style: { fontSize: "0.7rem", color: "var(--color-text-muted)" }, children: "DIFFICULTY" }), _jsx("span", { style: { display: "inline-flex", alignItems: "center" }, children: _jsx(DifficultyBadge, { difficulty: difficulty }) })] }), _jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "0.25rem" }, children: [_jsx("span", { className: "data-label", style: { fontSize: "0.7rem", color: "var(--color-text-muted)" }, children: "CONFIDENCE" }), _jsxs("span", { style: {
                                    fontSize: "0.875rem",
                                    fontWeight: 600,
                                    color: confidence >= 0.85 ? "hsl(158,64%,55%)" : confidence >= 0.5 ? "hsl(43,96%,56%)" : "hsl(351,90%,60%)"
                                }, children: [confidence >= 0.85 ? "High" : confidence >= 0.5 ? "Medium" : "Low", " (", Math.round(confidence * 100), "%)"] })] }), _jsxs("div", { style: { gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: "0.25rem", borderTop: "1px solid rgba(255, 255, 255, 0.05)", paddingTop: "0.75rem" }, children: [_jsx("span", { className: "data-label", style: { fontSize: "0.7rem", color: "var(--color-text-muted)" }, children: "WHY (Evidence from Content)" }), _jsx("p", { style: { fontSize: "0.875rem", color: "var(--color-text-secondary)", margin: 0, lineHeight: 1.5 }, children: interest_reason })] }), _jsxs("div", { style: { gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: "0.25rem", borderTop: "1px solid rgba(255, 255, 255, 0.05)", paddingTop: "0.75rem" }, children: [_jsx("span", { className: "data-label", style: { fontSize: "0.7rem", color: "var(--color-text-muted)" }, children: "WHY THIS RECOMMENDATION (Connection to Interest)" }), _jsx("p", { style: { fontSize: "0.875rem", color: "var(--color-text-secondary)", margin: 0, lineHeight: 1.5 }, children: recommendation_reason })] })] }), recommended_reel.description && (_jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "0.35rem" }, children: [_jsx("span", { className: "data-label", style: { fontSize: "0.7rem", color: "var(--color-text-muted)" }, children: "DESCRIPTION" }), _jsx("p", { style: {
                            fontSize: "0.875rem",
                            color: "var(--color-text-secondary)",
                            lineHeight: 1.6,
                            margin: 0,
                        }, children: recommended_reel.description })] })), recommended_reel.tags?.length > 0 && (_jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: "0.35rem" }, children: recommended_reel.tags.map((tag) => (_jsxs("span", { className: "chip", style: {
                        background: "rgba(255,255,255,0.04)",
                        color: "var(--color-text-muted)",
                        border: "1px solid rgba(255,255,255,0.06)",
                        fontSize: "0.7rem",
                    }, children: ["#", tag] }, tag))) })), _jsxs("div", { style: {
                    display: "flex",
                    gap: "0.625rem",
                    flexWrap: "wrap",
                    alignItems: "center",
                }, children: [_jsxs("a", { href: recommended_reel.source_url || "#", target: "_blank", rel: "noopener noreferrer", className: "btn btn-primary", "aria-label": `Watch ${recommended_reel.title} — opens in new tab`, "data-testid": "watch-reel-button", style: { flex: "1 1 auto", minWidth: "120px" }, children: ["Watch Reel", _jsx("span", { "aria-hidden": "true", style: { fontSize: "0.75rem" }, children: "\u2197" })] }), _jsx("button", { className: "btn btn-ghost", onClick: handleSave, disabled: isAccepted || isDismissed, "aria-label": isAccepted ? "Already saved" : "Save this recommendation", "aria-pressed": isAccepted, "data-testid": "save-button", children: isAccepted ? "✓ Saved" : "Save" }), _jsx("button", { className: "btn btn-danger-ghost", onClick: handleDismiss, disabled: isDismissed, "aria-label": "Dismiss this recommendation", "aria-pressed": isDismissed, "data-testid": "dismiss-button", children: "Dismiss" })] })] }, animationKey));
}
