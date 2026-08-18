import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusDot } from "@/components/ui/StatusDot";
export function HealthPanel({ health, error, loading }) {
    return (_jsxs("section", { "aria-label": "API health status", style: {
            background: "rgba(14,17,32,0.5)",
            borderRadius: "var(--radius-lg)",
            border: "1px solid rgba(99,144,250,0.12)",
            padding: "1rem 1.25rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
        }, "data-testid": "health-panel", children: [_jsxs("div", { style: { display: "flex", alignItems: "center", gap: "0.5rem" }, children: [_jsx(StatusDot, { status: loading ? "loading" : error ? "error" : health?.status === "ok" ? "ok" : "error" }), _jsx("span", { className: "data-label", children: "API Status" })] }), loading && (_jsxs("div", { style: { display: "flex", flexDirection: "column", gap: "0.5rem" }, role: "status", "aria-label": "Loading API status\u2026", children: [_jsx(Skeleton, { width: "60%", height: "0.75rem" }), _jsx(Skeleton, { width: "40%", height: "0.75rem" })] })), !loading && error && (_jsx("p", { role: "alert", style: {
                    fontSize: "0.8125rem",
                    color: "hsl(351,90%,60%)",
                    margin: 0,
                }, children: "Backend unreachable \u2014 start the FastAPI server" })), !loading && health && (_jsxs("dl", { style: {
                    display: "grid",
                    gridTemplateColumns: "auto 1fr",
                    columnGap: "1.5rem",
                    rowGap: "0.25rem",
                    margin: 0,
                }, children: [_jsx(HealthRow, { label: "Status", value: health.status, ok: health.status === "ok" }), _jsx(HealthRow, { label: "Service", value: health.service }), _jsx(HealthRow, { label: "Version", value: health.version })] }))] }));
}
function HealthRow({ label, value, ok, }) {
    const color = ok !== undefined
        ? ok
            ? "hsl(158,64%,55%)"
            : "hsl(351,90%,60%)"
        : "var(--color-text-primary)";
    return (_jsxs(_Fragment, { children: [_jsx("dt", { style: {
                    fontSize: "0.75rem",
                    color: "var(--color-text-muted)",
                    fontWeight: 500,
                }, children: label }), _jsxs("dd", { style: {
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    color,
                    margin: 0,
                    fontFamily: label === "Version" ? "monospace" : undefined,
                }, children: [ok !== undefined && (_jsx("span", { "aria-hidden": "true", children: ok ? "✓ " : "✗ " })), value] })] }));
}
