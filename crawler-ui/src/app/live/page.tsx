"use client"

import { useState, useEffect, useRef } from "react"
import { AnimatePresence } from "framer-motion"
import { useJobs } from "@/hooks/useJobs"
import { usePages } from "@/hooks/usePages"
import { useStats } from "@/hooks/useStats"
import { Badge } from "@/components/ui/badge"
import { Activity, Globe, ListChecks, Clock, History, Zap } from "lucide-react"

export default function LivePage() {
  const { data: jobs } = useJobs()
  const { data: pages } = usePages({ limit: 50 })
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

  const workerActivity = running.map((j) => ({ worker: "Worker 1", url: j.url, status: j.status }))

  const statCards = [
    { label: "Active Jobs", value: running.length, icon: Activity, color: "#6366f1", bg: "rgba(99, 102, 241, 0.1)" },
    { label: "Queue Size", value: queued.length, icon: ListChecks, color: "#f59e0b", bg: "rgba(245, 158, 11, 0.1)" },
    { label: "Completed", value: completed.length, icon: Clock, color: "#10b981", bg: "rgba(16, 185, 129, 0.1)" },
    { label: "Total Pages", value: stats?.pages_crawled ?? 0, icon: Globe, color: "#6366f1", bg: "rgba(99, 102, 241, 0.1)" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">Live Monitor</h1>
        <p className="text-sm mt-1 text-muted-foreground">{stats?.pages_crawled ?? 0} pages crawled</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((item, i) => (
          <div
            key={item.label}
            className="rounded-xl bg-card smooth-shadow p-5"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{item.label}</span>
              <item.icon className="h-4 w-4" style={{ color: item.color }} />
            </div>
            <p className="text-2xl font-bold tabular-nums" style={{ color: item.color }}>{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl bg-card smooth-shadow p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            Worker Activity
          </h3>
          <div className="space-y-2">
            {workerActivity.length === 0 ? (
              <p className="text-sm py-8 text-center text-muted-foreground">No active workers</p>
            ) : (
              workerActivity.map((w, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-lg border px-3 py-2.5"
                >
                  <div className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold bg-primary/10 text-primary shrink-0">
                    {w.worker.split(" ")[1]}
                  </div>
                  <span className="text-sm truncate flex-1 text-foreground">{w.url}</span>
                  <Badge
                    className="text-xs border shrink-0"
                    style={{
                      backgroundColor: "rgba(99, 102, 241, 0.1)",
                      color: "#6366f1",
                      borderColor: "rgba(99, 102, 241, 0.2)",
                    }}
                  >
                    {w.status}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl bg-card smooth-shadow p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <History className="h-4 w-4 text-primary" />
            Activity Feed
          </h3>
          <div className="space-y-1 max-h-[360px] overflow-y-auto">
            <AnimatePresence>
              {activityFeed.current.length === 0 ? (
                <p className="text-sm py-8 text-center text-muted-foreground">Waiting for activity...</p>
              ) : (
                activityFeed.current.slice(0, 20).map((entry, i) => (
                  <div
                    key={`${entry.msg}-${i}`}
                    className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm hover:bg-muted transition-colors"
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-success" />
                    <span className="truncate flex-1 text-muted-foreground">{entry.msg}</span>
                    <span className="text-xs tabular-nums shrink-0 text-muted-foreground/60">
                      {entry.time.toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-card smooth-shadow p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Globe className="h-4 w-4 text-primary" />
          Recently Crawled
        </h3>
        <div className="space-y-1">
          {recentUrls.length === 0 ? (
            <p className="text-sm py-8 text-center text-muted-foreground">No pages crawled yet</p>
          ) : (
            recentUrls.map((item, i) => (
              <div
                key={`${item.url}-${i}`}
                className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm hover:bg-muted transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-primary" />
                <span className="font-mono text-xs truncate flex-1 text-foreground">{item.url}</span>
                <span className="text-xs tabular-nums shrink-0 text-muted-foreground/60">
                  {item.time.toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
