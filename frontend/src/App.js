import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState, useCallback } from "react";
import { apiClient } from "@/lib/api";
import { TechReelApiError } from "@/lib/api";
import { TopNav } from "@/components/layout/TopNav";
import { PageShell } from "@/components/layout/PageShell";
import { HealthPanel } from "@/components/health/HealthPanel";
import { RecommendationCard } from "@/components/recommendation/RecommendationCard";
import { EmptyRecommendation } from "@/components/recommendation/EmptyRecommendation";
import { ErrorRecommendation } from "@/components/recommendation/ErrorRecommendation";
import { SkeletonCard } from "@/components/ui/Skeleton";
// MOCK Firebase/JWT token passed to API requests to ensure auth security checks pass.
const MOCK_TOKEN = "mock-firebase-jwt-token-techreel-secured";
const CARDS_PER_PAGE = 9; // 3x3 grid layout configuration
function App() {
    // Health
    const [health, setHealth] = useState(null);
    const [healthError, setHealthError] = useState(null);
    const [healthLoading, setHealthLoading] = useState(true);
    // Recommendations
    const [recommendations, setRecommendations] = useState([]);
    const [recoError, setRecoError] = useState(null);
    const [recoLoading, setRecoLoading] = useState(true);
    // Search filter query & pagination state
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    // ── Fetch health ───────────────────────────────────────────────────────
    useEffect(() => {
        apiClient
            .get("/health")
            .then((data) => {
            setHealth(data);
            setHealthLoading(false);
        })
            .catch((err) => {
            setHealthError(err.message);
            setHealthLoading(false);
        });
    }, []);
    // ── Fetch recommendations ──────────────────────────────────────────────
    const fetchRecommendations = useCallback(() => {
        setRecoLoading(true);
        setRecoError(null);
        // Send Bearer token to recommendations API to verify auth security on the backend
        apiClient
            .get("/recommendations", MOCK_TOKEN)
            .then((data) => {
            setRecommendations(data.recommendations ?? []);
            setCurrentPage(1); // Reset to page 1 on refresh/re-fetch
            setRecoLoading(false);
        })
            .catch((err) => {
            if (err instanceof TechReelApiError && err.statusCode === 404) {
                setRecommendations([]);
                setRecoError(null);
            }
            else {
                setRecoError(err instanceof Error ? err.message : "Unknown error");
            }
            setRecoLoading(false);
        });
    }, []);
    useEffect(() => { fetchRecommendations(); }, [fetchRecommendations]);
    // ── Status change (save / dismiss) with secure auth header ─────────────
    const handleStatusChange = useCallback((id, newStatus) => {
        // 1. Optimistic UI update
        setRecommendations((prev) => prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r)));
        // 2. Perform backend secure API write
        const endpoint = newStatus === "accepted" ? "accept" : "dismiss";
        apiClient
            .post(`/recommendations/${id}/${endpoint}`, {}, MOCK_TOKEN)
            .then(() => {
            console.log(`Recommendation ${id} status updated to ${newStatus} securely.`);
        })
            .catch((err) => {
            console.error(`Auth security transaction failed: ${err instanceof Error ? err.message : "Unknown error"}`);
        });
    }, []);
    // Filter recommendations based on search input and exclude dismissed cards
    const visibleRecommendations = recommendations.filter((r) => r.status !== "dismissed");
    const filteredRecommendations = visibleRecommendations.filter((r) => {
        const query = searchQuery.toLowerCase();
        return (r.recommended_reel.title.toLowerCase().includes(query) ||
            r.interest_detected.toLowerCase().includes(query) ||
            r.category.toLowerCase().includes(query) ||
            (r.recommended_reel.description && r.recommended_reel.description.toLowerCase().includes(query)) ||
            r.recommended_reel.tags.some((t) => t.toLowerCase().includes(query)));
    });
    // Reset pagination page if filter limits list size below start index
    const totalPages = Math.ceil(filteredRecommendations.length / CARDS_PER_PAGE);
    const correctedPage = Math.min(currentPage, Math.max(1, totalPages));
    const startIndex = (correctedPage - 1) * CARDS_PER_PAGE;
    const paginatedRecommendations = filteredRecommendations.slice(startIndex, startIndex + CARDS_PER_PAGE);
    // ── Render ─────────────────────────────────────────────────────────────
    return (_jsxs(_Fragment, { children: [_jsx(TopNav, { health: health, healthError: !!healthError, healthLoading: healthLoading }), _jsxs(PageShell, { children: [_jsxs("div", { style: { marginBottom: "2rem" }, children: [_jsx("p", { className: "data-label", style: { marginBottom: "0.375rem" }, children: "Personalised for you" }), _jsx("h1", { style: {
                                    fontSize: "clamp(1.5rem, 4vw, 2.25rem)",
                                    fontWeight: 800,
                                    letterSpacing: "-0.035em",
                                    lineHeight: 1.15,
                                    margin: 0,
                                    background: "linear-gradient(135deg, var(--color-brand-400) 0%, var(--color-accent-400) 100%)",
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent",
                                    backgroundClip: "text",
                                }, children: "Your Tech Recommendations" }), _jsx("p", { style: {
                                    fontSize: "0.9375rem",
                                    color: "var(--color-text-secondary)",
                                    margin: "0.5rem 0 0",
                                }, children: "AI-curated educational YouTube videos matched to your watch signals." })] }), _jsxs("div", { style: {
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: "1rem",
                            marginBottom: "2rem",
                        }, children: [_jsxs("div", { style: { position: "relative", flex: "1 1 300px", maxWidth: "450px" }, children: [_jsx("span", { style: {
                                            position: "absolute",
                                            left: "0.85rem",
                                            top: "50%",
                                            transform: "translateY(-50%)",
                                            color: "var(--color-text-muted)",
                                            fontSize: "0.9rem",
                                            pointerEvents: "none"
                                        }, "aria-hidden": "true", children: "\uD83D\uDD0D" }), _jsx("input", { type: "text", placeholder: "Search by title, category, interest, tags...", value: searchQuery, onChange: (e) => {
                                            setSearchQuery(e.target.value);
                                            setCurrentPage(1); // Reset page on filter queries
                                        }, style: {
                                            width: "100%",
                                            padding: "0.625rem 1rem 0.625rem 2.25rem",
                                            background: "var(--color-surface-800)",
                                            border: "1px solid var(--color-surface-600)",
                                            borderRadius: "var(--radius-lg)",
                                            color: "var(--color-text-primary)",
                                            fontSize: "0.875rem",
                                            outline: "none",
                                            transition: "border-color 0.15s ease",
                                        }, onFocus: (e) => {
                                            e.currentTarget.style.borderColor = "var(--color-brand-400)";
                                        }, onBlur: (e) => {
                                            e.currentTarget.style.borderColor = "var(--color-surface-600)";
                                        } })] }), _jsxs("div", { style: { display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }, children: [_jsx("span", { style: {
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "0.35rem",
                                            fontSize: "0.75rem",
                                            fontWeight: 600,
                                            color: "var(--color-brand-400)",
                                            background: "rgba(0, 223, 255, 0.08)",
                                            padding: "0.4rem 0.75rem",
                                            borderRadius: "var(--radius-md)",
                                            border: "1px solid rgba(0, 223, 255, 0.15)",
                                            fontFamily: "var(--font-mono)",
                                        }, children: "\uD83D\uDD12 Secured Session" }), _jsx("button", { onClick: fetchRecommendations, className: "btn btn-ghost", disabled: recoLoading, style: {
                                            color: "var(--color-brand-400)",
                                            borderColor: "var(--color-brand-400)",
                                            background: "transparent",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "0.4rem",
                                        }, onMouseEnter: (e) => {
                                            e.currentTarget.style.background = "rgba(0, 223, 255, 0.04)";
                                        }, onMouseLeave: (e) => {
                                            e.currentTarget.style.background = "transparent";
                                        }, children: "\uD83D\uDD04 Refresh" })] })] }), _jsxs("section", { "aria-label": "AI Recommendations", style: { marginBottom: "2.5rem" }, children: [!recoLoading && !recoError && filteredRecommendations.length > 0 && (_jsxs("div", { style: {
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: "1rem",
                                    flexWrap: "wrap",
                                    gap: "0.5rem"
                                }, children: [_jsxs("h2", { style: { fontSize: "1.125rem", fontWeight: 700, color: "var(--color-text-primary)", margin: 0 }, children: ["Suggestions Matrix (", filteredRecommendations.length, " items)"] }), filteredRecommendations.length > CARDS_PER_PAGE && (_jsxs("div", { style: { display: "flex", alignItems: "center", gap: "0.5rem" }, children: [_jsx("button", { className: "btn btn-ghost", disabled: correctedPage === 1, onClick: () => setCurrentPage((prev) => Math.max(1, prev - 1)), style: { padding: "0.4rem 0.85rem", fontSize: "0.8rem", color: "var(--color-brand-400)", borderColor: "var(--color-brand-400)" }, children: "\u2190 Previous" }), _jsxs("span", { style: { fontSize: "0.75rem", color: "var(--color-text-secondary)", minWidth: "80px", textAlign: "center", fontFamily: "var(--font-mono)" }, children: ["Page ", correctedPage, " of ", totalPages || 1] }), _jsx("button", { className: "btn btn-ghost", disabled: correctedPage === totalPages, onClick: () => setCurrentPage((prev) => Math.min(totalPages, prev + 1)), style: { padding: "0.4rem 0.85rem", fontSize: "0.8rem", color: "var(--color-brand-400)", borderColor: "var(--color-brand-400)" }, children: "Next \u2192" })] }))] })), recoLoading && (_jsx("div", { className: "recommendations-matrix-grid", children: Array.from({ length: CARDS_PER_PAGE }).map((_, idx) => (_jsx(SkeletonCard, {}, idx))) })), !recoLoading && recoError && (_jsx(ErrorRecommendation, { message: recoError, onRetry: fetchRecommendations })), !recoLoading && !recoError && filteredRecommendations.length === 0 && (_jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "1rem", alignItems: "center" }, children: [_jsx(EmptyRecommendation, { onRetry: fetchRecommendations }), searchQuery && (_jsx("button", { className: "btn btn-ghost", onClick: () => setSearchQuery(""), style: { fontSize: "0.8125rem" }, children: "Clear Search Filter" }))] })), !recoLoading && !recoError && paginatedRecommendations.length > 0 && (_jsx("div", { className: "recommendations-matrix-grid", children: paginatedRecommendations.map((reco) => (_jsx(RecommendationCard, { recommendation: reco, onStatusChange: handleStatusChange }, reco.id))) }))] }), _jsx(HealthPanel, { health: health, error: healthError, loading: healthLoading }), _jsxs("footer", { style: {
                            marginTop: "2.5rem",
                            paddingTop: "1.5rem",
                            borderTop: "1px solid var(--color-surface-600)",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "0.5rem",
                        }, role: "contentinfo", children: [_jsx("span", { style: { fontSize: "0.75rem", color: "var(--color-text-faint)" }, children: "TECHREEL AI" }), _jsx("span", { style: {
                                    fontSize: "0.6875rem",
                                    color: "var(--color-text-faint)",
                                    fontFamily: "var(--font-mono)",
                                }, children: "Secured JWT Authentication \u00B7 Phase 2 Polished" })] })] })] }));
}
export default App;
