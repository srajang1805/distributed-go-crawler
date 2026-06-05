"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useJobs } from "@/hooks/useJobs"
import { usePages } from "@/hooks/usePages"
import { useStats } from "@/hooks/useStats"
import { Badge } from "@/components/ui/badge"
import { Activity, Globe, ListChecks, Clock, History, Zap } from "lucide-react"

const statusStyles: Record<string, React.CSSProperties> = {
  queued: { backgroundColor: "rgba(161, 109, 59, 0.15)", color: "#a16d3b", borderColor: "rgba(161, 109, 59, 0.25)" },
  running: { backgroundColor: "rgba(196, 154, 74, 0.15)", color: "#c49a4a", borderColor: "rgba(196, 154, 74, 0.25)" },
  completed: { backgroundColor: "rgba(97, 114, 94, 0.15)", color: "#61725e", borderColor: "rgba(97, 114, 94, 0.25)" },
  failed: { backgroundColor: "rgba(184, 92, 74, 0.15)", color: "#b85c4a", borderColor: "rgba(184, 92, 74, 0.25)" },
}

export default function LivePage() {
  const { data: jobs, isLoading: jobsLoading } = useJobs()
  const { data: pages, isLoading: pagesLoading } = usePages({ limit: 50 })
  const { data: stats } = useStats()
  const [recentUrls, setRecentUrls] = useState<{ url: string; time: Date }[]>([])
  const prevLenRef = useRef(0)
  const pageList = Array.isArray(pages) ? pages : []
  const jobList = Array.isArray(jobs) ? jobs : []

  useEffect(() => {
    if (pageList.length === 0) return
    if (pageList.length > prevLenRef.current) {
      const newOnes = pageList.slice(prevLenRef.current).map((p) => ({ url: p.url, time: new Date() }))
      setRecentUrls((prev) => [...newOnes, ...prev].slice(0, 20))
      prevLenRef.current = pageList.length
    }
  }, [pageList])

  const running = jobList.filter((j) => j.status === "running")
  const queued = jobList.filter((j) => j.status === "queued")
  const completed = jobList.filter((j) => j.status === "completed")

  const activityFeed = useRef<{ msg: string; time: Date; type: string }[]>([])
  const [, forceUpdate] = useState(0)

  useEffect(() => {
    if (pageList.length === 0) return
    const latest = pageList[pageList.length - 1]
    if (latest) {
      activityFeed.current.unshift({
        msg: `Page crawled: ${latest.url}`,
        time: new Date(),
        type: "crawl",
      })
      if (activityFeed.current.length > 50) activityFeed.current = activityFeed.current.slice(0, 50)
      forceUpdate((n) => n + 1)
    }
  }, [pageList])

  const workerActivity = [
    ...running.map((j) => ({ worker: "Worker 1", url: j.url, status: j.status })),
  ]

  const statCards = [
    { label: "Active Jobs", value: running.length, icon: Activity, color: "#c49a4a" },
    { label: "Queue Size", value: queued.length, icon: ListChecks, color: "#a16d3b" },
    { label: "Completed", value: completed.length, icon: Clock, color: "#61725e" },
    { label: "Total Pages", value: stats?.pages_crawled ?? 0, icon: Globe, color: "#c49a4a" },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-xl font-heading font-bold tracking-tight" style={{ color: "var(--foreground)" }}>Live</h1>
        <p className="text-sm mt-1" style={{ color: "var(--muted-foreground)" }}>{stats?.pages_crawled ?? 0} pages</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-xl border p-4 parchment-panel"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-heading font-medium uppercase tracking-[0.15em]" style={{ color: "var(--muted-foreground)" }}>{item.label}</span>
              <item.icon className="h-4 w-4" style={{ color: item.color }} />
            </div>
            <p className="text-3xl font-heading font-bold tabular-nums" style={{ color: item.color }}>{item.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border p-4 parchment-panel" style={{ borderColor: "var(--border)" }}>
          <h3 className="text-sm font-heading font-medium mb-3 flex items-center gap-2" style={{ color: "var(--foreground)" }}>
            <Zap className="h-4 w-4" style={{ color: "#c49a4a" }} />
            Worker Activity
          </h3>
          <div className="space-y-2">
            {workerActivity.length === 0 ? (
              <p className="text-sm py-8 text-center" style={{ color: "var(--muted-foreground)" }}>No active workers</p>
            ) : (
              workerActivity.map((w, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3 rounded-lg border px-3 py-2"
                  style={{ borderColor: "rgba(196, 154, 74, 0.1)" }}
                >
                  <div
                    className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-medium shrink-0"
                    style={{ backgroundColor: "rgba(196, 154, 74, 0.1)", color: "#c49a4a" }}
                  >
                    {w.worker.split(" ")[1]}
                  </div>
                  <span className="text-sm truncate flex-1" style={{ color: "var(--foreground)" }}>{w.url}</span>
                  <Badge className="text-xs px-2 py-0.5 shrink-0 border" style={statusStyles[w.status]}>
                    {w.status}
                  </Badge>
                </motion.div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border p-4 parchment-panel" style={{ borderColor: "var(--border)" }}>
          <h3 className="text-sm font-heading font-medium mb-3 flex items-center gap-2" style={{ color: "var(--foreground)" }}>
            <History className="h-4 w-4" style={{ color: "#c49a4a" }} />
            Activity Feed
          </h3>
          <div className="space-y-1 max-h-[400px] overflow-y-auto">
            <AnimatePresence>
              {activityFeed.current.length === 0 ? (
                <p className="text-sm py-8 text-center" style={{ color: "var(--muted-foreground)" }}>Waiting for activity…</p>
              ) : (
                activityFeed.current.slice(0, 20).map((entry, i) => (
                  <motion.div
                    key={`${entry.msg}-${i}`}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm"
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--muted)"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: "#61725e" }} />
                    <span className="truncate flex-1" style={{ color: "var(--muted-foreground)" }}>{entry.msg}</span>
                    <span className="text-xs tabular-nums shrink-0" style={{ color: "rgba(140, 126, 113, 0.6)" }}>
                      {entry.time.toLocaleTimeString()}
                    </span>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="rounded-xl border p-4 parchment-panel" style={{ borderColor: "var(--border)" }}>
        <h3 className="text-sm font-heading font-medium mb-3 flex items-center gap-2" style={{ color: "var(--foreground)" }}>
          <Globe className="h-4 w-4" style={{ color: "#c49a4a" }} />
          Recently Crawled
        </h3>
        <div className="space-y-1">
          {recentUrls.length === 0 ? (
            <p className="text-sm py-8 text-center" style={{ color: "var(--muted-foreground)" }}>No pages crawled yet</p>
          ) : (
            recentUrls.map((item, i) => (
              <motion.div
                key={`${item.url}-${i}`}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02 }}
                className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm"
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--muted)"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
              >
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: "#c49a4a" }} />
                <span className="font-mono text-xs truncate flex-1" style={{ color: "var(--foreground)" }}>{item.url}</span>
                <span className="text-xs tabular-nums shrink-0" style={{ color: "rgba(140, 126, 113, 0.6)" }}>
                  {item.time.toLocaleTimeString()}
                </span>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  )
}
