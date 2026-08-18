import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function Skeleton({ width = "100%", height = "1rem", borderRadius, className = "", style, }) {
    return (_jsx("div", { className: `skeleton ${className}`, style: {
            width,
            height,
            borderRadius,
            flexShrink: 0,
            ...style,
        }, role: "status", "aria-label": "Loading\u2026", "aria-busy": "true" }));
}
// ── Compound variants ────────────────────────────────────────────────────────
export function SkeletonText({ lines = 2, lastLineWidth = "65%", }) {
    return (_jsx("div", { style: { display: "flex", flexDirection: "column", gap: "0.5rem" }, "aria-label": "Loading text\u2026", role: "status", children: Array.from({ length: lines }).map((_, i) => (_jsx(Skeleton, { height: "0.875rem", width: i === lines - 1 ? lastLineWidth : "100%" }, i))) }));
}
export function SkeletonCard() {
    return (_jsxs("div", { className: "card", style: { padding: "1.75rem", display: "flex", flexDirection: "column", gap: "1.25rem" }, role: "status", "aria-label": "Loading recommendation\u2026", children: [_jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" }, children: [_jsxs("div", { style: { display: "flex", gap: "0.5rem" }, children: [_jsx(Skeleton, { width: "80px", height: "1.5rem", borderRadius: "99px" }), _jsx(Skeleton, { width: "70px", height: "1.5rem", borderRadius: "99px" })] }), _jsx(Skeleton, { width: "72px", height: "72px", borderRadius: "50%" })] }), _jsx(Skeleton, { width: "70%", height: "1.5rem" }), _jsx(SkeletonText, { lines: 3, lastLineWidth: "50%" }), _jsx(Skeleton, { width: "100%", height: "1px", style: { opacity: 0.4 } }), _jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "0.5rem" }, children: [_jsx(Skeleton, { width: "120px", height: "0.75rem" }), _jsx(Skeleton, { width: "100%", height: "6px", borderRadius: "99px" })] }), _jsxs("div", { style: { display: "flex", gap: "0.75rem" }, children: [_jsx(Skeleton, { width: "110px", height: "2.25rem", borderRadius: "0.625rem" }), _jsx(Skeleton, { width: "70px", height: "2.25rem", borderRadius: "0.625rem" }), _jsx(Skeleton, { width: "70px", height: "2.25rem", borderRadius: "0.625rem" })] })] }));
}
