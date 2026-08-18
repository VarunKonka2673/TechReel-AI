import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const STATUS_STYLES = {
    ok: { color: "hsl(158,64%,55%)", label: "Online" },
    error: { color: "hsl(351,90%,60%)", label: "Offline" },
    loading: { color: "hsl(43,96%,56%)", label: "Connecting…" },
};
export function StatusDot({ status, size = 8, showLabel = false }) {
    const { color, label } = STATUS_STYLES[status];
    return (_jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: "0.4rem" }, "aria-label": `API status: ${label}`, title: label, children: [_jsx("span", { className: status !== "loading" ? "status-dot-pulse" : undefined, style: {
                    display: "inline-block",
                    width: size,
                    height: size,
                    borderRadius: "50%",
                    background: color,
                    color,
                    flexShrink: 0,
                }, role: "img", "aria-hidden": "true" }), showLabel && (_jsx("span", { style: { fontSize: "0.75rem", color: "var(--color-text-secondary)" }, children: label }))] }));
}
