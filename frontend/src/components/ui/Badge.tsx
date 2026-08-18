/**
 * Badge — category and difficulty labels with semantic colour mapping.
 */

import type { ReelCategory, Difficulty } from "@/types";

// ── Category colour map ──────────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  ai:                   { bg: "rgba(167,139,250,.18)", text: "#c4b5fd", label: "AI" },
  dsa:                  { bg: "rgba(167,139,250,.15)", text: "#c4b5fd", label: "DSA" },
  java:                 { bg: "rgba(251,191,36,.12)",  text: "#fcd34d", label: "Java" },
  hld:                  { bg: "rgba(52,211,153,.12)",  text: "#6ee7b7", label: "HLD" },
  cybersecurity:        { bg: "rgba(239,68,68,.12)",   text: "#fca5a5", label: "Cybersecurity" },
  cloud:                { bg: "rgba(56,189,248,.12)",  text: "#7dd3fc", label: "Cloud" },
  hardware:             { bg: "rgba(249,115,22,.12)",  text: "#fdba74", label: "Hardware" },
  career:               { bg: "rgba(96,144,250,.15)",  text: "#a0bffd", label: "Career" },
  other:                { bg: "rgba(100,116,139,.15)", text: "#94a3b8", label: "Other" },
  
  software_engineering: { bg: "rgba(96,144,250,.15)",  text: "#a0bffd", label: "Engineering" },
  system_design:        { bg: "rgba(52,211,153,.12)",  text: "#6ee7b7", label: "System Design" },
  web_development:      { bg: "rgba(251,191,36,.12)",  text: "#fcd34d", label: "Web Dev" },
  cloud_computing:      { bg: "rgba(56,189,248,.12)",  text: "#7dd3fc", label: "Cloud" },
  devops:               { bg: "rgba(249,115,22,.12)",  text: "#fdba74", label: "DevOps" },
  ai_ml:                { bg: "rgba(167,139,250,.18)", text: "#c4b5fd", label: "AI / ML" },
  data_science:         { bg: "rgba(52,211,153,.12)",  text: "#6ee7b7", label: "Data Science" },
  mobile_development:   { bg: "rgba(251,191,36,.12)",  text: "#fcd34d", label: "Mobile" },
  database_engineering: { bg: "rgba(56,189,248,.12)",  text: "#7dd3fc", label: "Databases" },
  blockchain:           { bg: "rgba(249,115,22,.12)",  text: "#fdba74", label: "Blockchain" },
  game_development:     { bg: "rgba(239,68,68,.12)",   text: "#fca5a5", label: "Game Dev" },
  embedded_iot:         { bg: "rgba(52,211,153,.12)",  text: "#6ee7b7", label: "Embedded / IoT" },
  open_source:          { bg: "rgba(96,144,250,.15)",  text: "#a0bffd", label: "Open Source" },
  general_tech:         { bg: "rgba(100,116,139,.15)", text: "#94a3b8", label: "General Tech" },
};

const DIFFICULTY_COLORS: Record<string, { bg: string; text: string }> = {
  beginner:     { bg: "rgba(52,211,153,.15)",  text: "#6ee7b7" },
  intermediate: { bg: "rgba(251,191,36,.13)",  text: "#fcd34d" },
  advanced:     { bg: "rgba(239,68,68,.14)",   text: "#fca5a5" },
};

// ── Components ───────────────────────────────────────────────────────────────

interface CategoryBadgeProps {
  category: ReelCategory;
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  const normKey = (category || "").toLowerCase();
  const c = CATEGORY_COLORS[normKey] ?? { bg: "rgba(100,116,139,.15)", text: "#94a3b8", label: category };
  return (
    <span
      className="chip"
      style={{ background: c.bg, color: c.text }}
      aria-label={`Category: ${c.label}`}
    >
      {c.label}
    </span>
  );
}

interface DifficultyBadgeProps {
  difficulty: Difficulty;
}

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  const normKey = (difficulty || "").toLowerCase();
  const d = DIFFICULTY_COLORS[normKey] ?? DIFFICULTY_COLORS.intermediate;
  const icon = normKey === "beginner" ? "◦" : normKey === "intermediate" ? "◈" : "◆";
  return (
    <span
      className="chip"
      style={{ background: d.bg, color: d.text }}
      aria-label={`Difficulty: ${difficulty}`}
    >
      <span aria-hidden="true">{icon}</span>
      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1).toLowerCase()}
    </span>
  );
}
