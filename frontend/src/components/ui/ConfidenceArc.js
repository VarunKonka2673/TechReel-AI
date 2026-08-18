import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * ConfidenceArc — SVG arc that animates to the given confidence value (0–1).
 * Uses stroke-dashoffset animation for smooth fill.
 */
import { useEffect, useRef } from "react";
export function ConfidenceArc({ value, size = 72, strokeWidth = 5 }) {
    const circleRef = useRef(null);
    const clamped = Math.max(0, Math.min(1, value));
    const pct = Math.round(clamped * 100);
    const radius = (size - strokeWidth * 2) / 2;
    const circumference = 2 * Math.PI * radius;
    const cx = size / 2;
    const cy = size / 2;
    // Animate stroke-dashoffset from full circumference → target
    useEffect(() => {
        const el = circleRef.current;
        if (!el)
            return;
        const target = circumference * (1 - clamped);
        // Set start state
        el.style.strokeDashoffset = `${circumference}`;
        el.style.transition = "none";
        // Trigger repaint then animate
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                el.style.transition = "stroke-dashoffset 0.7s cubic-bezier(0.16,1,0.3,1)";
                el.style.strokeDashoffset = `${target}`;
            });
        });
    }, [clamped, circumference]);
    // Colour: green for ≥70%, amber for ≥40%, rose otherwise
    const strokeColor = pct >= 70 ? "hsl(158,64%,55%)"
        : pct >= 40 ? "hsl(43,96%,56%)"
            : "hsl(351,90%,60%)";
    return (_jsxs("div", { role: "img", "aria-label": `Confidence: ${pct}%`, style: { position: "relative", width: size, height: size, flexShrink: 0 }, children: [_jsxs("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, fill: "none", "aria-hidden": "true", style: { transform: "rotate(-90deg)" }, children: [_jsx("circle", { cx: cx, cy: cy, r: radius, stroke: "rgba(255,255,255,0.06)", strokeWidth: strokeWidth }), _jsx("circle", { ref: circleRef, cx: cx, cy: cy, r: radius, stroke: strokeColor, strokeWidth: strokeWidth, strokeLinecap: "round", strokeDasharray: `${circumference} ${circumference}`, strokeDashoffset: circumference })] }), _jsxs("span", { style: {
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: size < 60 ? "0.7rem" : "0.875rem",
                    fontWeight: 700,
                    color: strokeColor,
                    letterSpacing: "-0.02em",
                }, "aria-hidden": "true", children: [pct, "%"] })] }));
}
