"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

interface MetricCardProps {
  label: string
  value: number
  icon: LucideIcon
  trend?: string
  trendDirection?: "up" | "down"
  subtext?: string
  loading?: boolean
  formatter?: (n: number) => string
  color?: "gold" | "forest" | "bronze" | "rust"
}

const colorMap = {
  gold: {
    bg: "rgba(196, 154, 74, 0.1)",
    text: "#c49a4a",
    border: "rgba(196, 154, 74, 0.2)",
    glow: "glow-gold",
  },
  forest: {
    bg: "rgba(97, 114, 94, 0.1)",
    text: "#61725e",
    border: "rgba(97, 114, 94, 0.2)",
    glow: "glow-forest",
  },
  bronze: {
    bg: "rgba(161, 109, 59, 0.1)",
    text: "#a16d3b",
    border: "rgba(161, 109, 59, 0.2)",
    glow: "",
  },
  rust: {
    bg: "rgba(184, 92, 74, 0.1)",
    text: "#b85c4a",
    border: "rgba(184, 92, 74, 0.2)",
    glow: "glow-rust",
  },
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  trend,
  trendDirection = "up",
  subtext,
  loading,
  formatter = (n) => n.toLocaleString(),
  color = "gold",
}: MetricCardProps) {
  const c = colorMap[color]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="relative rounded-xl border p-5 parchment-panel transition-shadow duration-300"
      style={{ borderColor: c.border }}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-heading font-medium uppercase tracking-[0.15em]" style={{ color: "var(--muted-foreground)" }}>
          {label}
        </span>
        <div
          className="flex items-center justify-center w-8 h-8 rounded-lg"
          style={{ backgroundColor: c.bg }}
        >
          <Icon className="h-4 w-4" style={{ color: c.text }} />
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          <div className="h-9 w-24 rounded-md animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
          <div className="h-3 w-32 rounded-md animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
        </div>
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="text-[40px] font-heading font-bold tracking-tight leading-none mb-1.5 tabular-nums"
            style={{ color: "var(--foreground)" }}
          >
            {formatter(value)}
          </motion.div>

          <div className="flex items-center gap-2">
            {trend && (
              <span
                className="inline-flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full"
                style={{
                  color: trendDirection === "up" ? "#61725e" : "#b85c4a",
                  backgroundColor: trendDirection === "up" ? "rgba(97, 114, 94, 0.1)" : "rgba(184, 92, 74, 0.1)",
                }}
              >
                {trendDirection === "up" ? "↑" : "↓"} {trend}
              </span>
            )}
            {subtext && (
              <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>{subtext}</span>
            )}
          </div>
        </>
      )}
    </motion.div>
  )
}
