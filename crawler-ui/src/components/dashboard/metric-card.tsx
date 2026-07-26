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
  color?: "indigo" | "emerald" | "amber" | "red"
}

const colorMap = {
  indigo: {
    bg: "rgba(99, 102, 241, 0.1)",
    text: "#6366f1",
    border: "rgba(99, 102, 241, 0.15)",
  },
  emerald: {
    bg: "rgba(16, 185, 129, 0.1)",
    text: "#10b981",
    border: "rgba(16, 185, 129, 0.15)",
  },
  amber: {
    bg: "rgba(245, 158, 11, 0.1)",
    text: "#f59e0b",
    border: "rgba(245, 158, 11, 0.15)",
  },
  red: {
    bg: "rgba(239, 68, 68, 0.1)",
    text: "#ef4444",
    border: "rgba(239, 68, 68, 0.15)",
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
  color = "indigo",
}: MetricCardProps) {
  const c = colorMap[color]

  return (
    <div className="relative rounded-xl bg-card smooth-shadow p-5">
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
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
          <div className="h-8 w-20 rounded-md animate-pulse bg-muted" />
          <div className="h-3 w-28 rounded-md animate-pulse bg-muted" />
        </div>
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="text-[32px] font-bold tracking-tight leading-none mb-1.5 tabular-nums text-foreground"
          >
            {formatter(value)}
          </motion.div>

          <div className="flex items-center gap-2">
            {trend && (
              <span
                className="inline-flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full"
                style={{
                  color: trendDirection === "up" ? "#10b981" : "#ef4444",
                  backgroundColor: trendDirection === "up" ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
                }}
              >
                {trendDirection === "up" ? "+" : "-"} {trend}
              </span>
            )}
            {subtext && (
              <span className="text-xs text-muted-foreground">{subtext}</span>
            )}
          </div>
        </>
      )}
    </div>
  )
}
