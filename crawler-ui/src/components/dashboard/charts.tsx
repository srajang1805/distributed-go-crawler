"use client"

import { motion } from "framer-motion"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

const tooltipStyle = {
  background: "#221e19",
  border: "1px solid rgba(196, 154, 74, 0.15)",
  borderRadius: "8px",
  fontSize: "13px",
  boxShadow: "0 4px 16px rgba(0,0,0,0.25)",
  fontFamily: "EB Garamond, serif",
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border p-3" style={tooltipStyle}>
      <p className="text-sm mb-1" style={{ color: "var(--muted-foreground)" }}>{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-sm font-medium" style={{ color: entry.color }}>
          {entry.name}: {entry.value.toLocaleString()}
        </p>
      ))}
    </div>
  )
}

interface LineChartCardProps {
  title: string
  data: { name: string; value: number }[]
  loading?: boolean
}

export function CrawlActivityChart({ title, data, loading }: LineChartCardProps) {
  return (
    <div className="rounded-xl border p-5 parchment-panel" style={{ borderColor: "var(--border)" }}>
      <h3 className="text-sm font-heading font-medium mb-4" style={{ color: "var(--foreground)" }}>{title}</h3>
      {loading ? (
        <div className="flex h-[260px] items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(196, 154, 74, 0.3)", borderTopColor: "#c49a4a" }} />
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(196, 154, 74, 0.08)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#8c7e71", fontFamily: "EB Garamond, serif" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#8c7e71", fontFamily: "EB Garamond, serif" }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="value" stroke="#c49a4a" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: "#c49a4a" }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  )
}

export function SystemHealthChart({ title, data, loading }: LineChartCardProps) {
  return (
    <div className="rounded-xl border p-5 parchment-panel" style={{ borderColor: "var(--border)" }}>
      <h3 className="text-sm font-heading font-medium mb-4" style={{ color: "var(--foreground)" }}>{title}</h3>
      {loading ? (
        <div className="flex h-[260px] items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(196, 154, 74, 0.3)", borderTopColor: "#c49a4a" }} />
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="healthGradientParchment" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#61725e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#61725e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(196, 154, 74, 0.08)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#8c7e71", fontFamily: "EB Garamond, serif" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#8c7e71", fontFamily: "EB Garamond, serif" }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" stroke="#61725e" strokeWidth={2} fill="url(#healthGradientParchment)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  )
}

const DONUT_COLORS = ["#c49a4a", "#a16d3b", "#61725e", "#b88a4a", "#8c6a50"]

export function MetricsDonut({ title, data, loading }: { title: string; data: { name: string; value: number }[]; loading?: boolean }) {
  return (
    <div className="rounded-xl border p-5 parchment-panel" style={{ borderColor: "var(--border)" }}>
      <h3 className="text-sm font-heading font-medium mb-4" style={{ color: "var(--foreground)" }}>{title}</h3>
      {loading ? (
        <div className="flex h-[260px] items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(196, 154, 74, 0.3)", borderTopColor: "#c49a4a" }} />
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  )
}
