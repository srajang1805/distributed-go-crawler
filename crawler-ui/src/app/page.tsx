"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useStats } from "@/hooks/useStats"
import { useJobs } from "@/hooks/useJobs"
import api from "@/lib/api"
import { getApiUrl } from "@/lib/api-config"
import { MetricCard } from "@/components/dashboard/metric-card"
import { CrawlActivityChart, SystemHealthChart, MetricsDonut } from "@/components/dashboard/charts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Globe, Database, Activity, Clock, CheckCircle, XCircle, AlertTriangle, ArrowRight, PlayCircle, Network, Radio, Download, FileJson, Database as DatabaseIcon, Loader2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const statusColors: Record<string, string> = {
  queued: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  running: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  failed: "bg-red-500/10 text-red-400 border-red-500/20",
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useStats()
  const { data: jobs } = useJobs()
  const router = useRouter()
  const [seeding, setSeeding] = useState(false)

  const hasData = stats?.pages_crawled != null && stats.pages_crawled > 0 && !isLoading

  const handleSeed = async () => {
    setSeeding(true)
    try {
      await api.post("/api/demo/load")
      router.push("/export-preview")
    } catch {
      setSeeding(false)
    }
  }

  const jobList = Array.isArray(jobs) ? jobs : []
  const lastJob = jobList.length > 0 ? jobList.reduce((a, b) => new Date(a.created_at) > new Date(b.created_at) ? a : b) : null
  const lastCrawlTime = lastJob ? Math.floor((Date.now() - new Date(lastJob.created_at).getTime()) / 60000) : null
  const running = jobList.filter((j) => j.status === "running").length
  const queued = jobList.filter((j) => j.status === "queued").length

  const cards = [
    { label: "Pages Crawled", key: "pages_crawled", icon: Globe, color: "gold" as const },
    { label: "DB Writes", key: "db_writes", icon: Database, color: "forest" as const },
    { label: "Requests Made", key: "requests_made", icon: Activity, color: "bronze" as const },
    { label: "Robots Blocked", key: "robots_blocked", icon: XCircle, color: "rust" as const },
    { label: "Robots Allowed", key: "robots_allowed", icon: CheckCircle, color: "forest" as const },
    { label: "DB Errors", key: "db_errors", icon: AlertTriangle, color: "rust" as const },
    { label: "Rate Limit Waits", key: "rate_limit_waits", icon: Clock, color: "bronze" as const },
  ]

  const lineData = stats
    ? [
        { name: "Crawled", value: stats.pages_crawled },
        { name: "DB Writes", value: stats.db_writes },
        { name: "Requests", value: stats.requests_made },
      ]
    : []

  const areaData = stats
    ? [
        { name: "Allowed", value: stats.robots_allowed },
        { name: "Blocked", value: stats.robots_blocked },
        { name: "Errors", value: stats.db_errors },
      ]
    : []

  const donutData = stats
    ? [
        { name: "Crawled", value: stats.pages_crawled },
        { name: "DB Writes", value: stats.db_writes },
        { name: "Requests", value: stats.requests_made },
        { name: "Allowed", value: stats.robots_allowed },
        { name: "Blocked", value: stats.robots_blocked },
      ]
    : []

  const recentJobs = jobList.slice(-5).reverse()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
        {!isLoading && !hasData && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border p-6 text-center"
          style={{ borderColor: "rgba(196, 154, 74, 0.2)", background: "rgba(196, 154, 74, 0.04)" }}
        >
          <DatabaseIcon className="h-8 w-8 mx-auto mb-3" style={{ color: "#c49a4a" }} />
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium mb-3" style={{ backgroundColor: "rgba(196, 154, 74, 0.12)", color: "#c49a4a" }}>
            <span className="inline-flex h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "#c49a4a" }} />
            Demo Dataset
          </div>
          <h2 className="text-lg font-heading font-bold mb-1" style={{ color: "var(--foreground)" }}>Try the Crawler Without Running a Real Crawl</h2>
          <p className="text-sm mb-4 max-w-md mx-auto" style={{ color: "var(--muted-foreground)" }}>
            Instantly load 27 go.dev documentation pages with realistic metadata, structured data, and chunked content. Explore the graph, export preview, and LLM dataset export — all with the same pipeline real crawls use.
          </p>
          <Button
            onClick={handleSeed}
            disabled={seeding}
            className="rounded-xl h-10 px-6 gap-2"
            style={{ backgroundColor: "#c49a4a", color: "#1a1713" }}
          >
            {seeding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <DatabaseIcon className="h-4 w-4" />
            )}
            {seeding ? "Loading…" : "Load Demo Dataset"}
          </Button>
        </motion.div>
      )}

      <section
        className="relative overflow-hidden rounded-xl border p-6 lg:p-8"
        style={{
          borderColor: "var(--border)",
          background: "linear-gradient(135deg, rgba(196, 154, 74, 0.04) 0%, transparent 50%, rgba(161, 109, 59, 0.02) 100%)",
        }}
      >
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <div
              className="flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium"
              style={{ backgroundColor: "rgba(97, 114, 94, 0.1)", color: "#61725e" }}
            >
              <span className="inline-flex h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "#61725e" }} />
              Healthy
            </div>
          </div>
          <h1 className="font-heading text-[36px] lg:text-[42px] font-bold tracking-tight leading-none mb-2" style={{ color: "var(--foreground)" }}>
            Crawl Archive
          </h1>
          <p className="text-sm mb-5" style={{ color: "var(--muted-foreground)" }}>
            {stats?.pages_crawled ?? 0} pages crawled · {jobs?.length ?? 0} jobs
          </p>
          <div className="flex items-center gap-3">
            <Link href="/crawl">
              <Button className="rounded-lg h-9 px-4 gap-2 text-xs" style={{ backgroundColor: "#c49a4a", color: "#1a1713" }}>
                <PlayCircle className="h-3.5 w-3.5" />
                Start Crawl
              </Button>
            </Link>
            <Link href="/graph">
              <Button variant="outline" className="rounded-lg h-9 px-4 gap-2 text-xs">
                <Network className="h-3.5 w-3.5" />
                Graph
              </Button>
            </Link>
            <Link href="/live">
              <Button variant="outline" className="rounded-lg h-9 px-4 gap-2 text-xs">
                <Radio className="h-3.5 w-3.5" />
                Live
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border p-4 parchment-panel"
          style={{ borderColor: "var(--border)" }}
        >
          <span className="text-xs font-heading font-medium uppercase tracking-[0.15em] block mb-1" style={{ color: "var(--muted-foreground)" }}>Last Crawl</span>
          {lastCrawlTime !== null ? (
            <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>{lastCrawlTime === 0 ? "Just now" : `${lastCrawlTime} minutes ago`}</p>
          ) : (
            <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>No crawls yet</p>
          )}
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.13 }}
          className="rounded-xl border p-4 parchment-panel"
          style={{ borderColor: "var(--border)" }}
        >
          <span className="text-xs font-heading font-medium uppercase tracking-[0.15em] block mb-1" style={{ color: "var(--muted-foreground)" }}>Database</span>
          <p className="text-sm font-medium flex items-center gap-2" style={{ color: "var(--foreground)" }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#61725e" }} />
            Connected
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="rounded-xl border p-4 parchment-panel"
          style={{ borderColor: "var(--border)" }}
        >
          <span className="text-xs font-heading font-medium uppercase tracking-[0.15em] block mb-1" style={{ color: "var(--muted-foreground)" }}>Active Workers</span>
          <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>{running > 0 ? `${running} active` : "Idle"}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.19 }}
          className="rounded-xl border p-4 parchment-panel"
          style={{ borderColor: "var(--border)" }}
        >
          <span className="text-xs font-heading font-medium uppercase tracking-[0.15em] block mb-1" style={{ color: "var(--muted-foreground)" }}>Queue</span>
          <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>{queued > 0 ? `${queued} pending` : "Empty"}</p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22 }}
        className="rounded-xl border p-5 parchment-panel"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center w-10 h-10 rounded-xl"
              style={{ backgroundColor: "rgba(196, 154, 74, 0.1)" }}
            >
              <FileJson className="h-5 w-5" style={{ color: "#c49a4a" }} />
            </div>
            <div>
              <h3 className="text-sm font-medium" style={{ color: "var(--foreground)" }}>LLM Dataset Export</h3>
              <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                {isLoading ? "Loading…" : `${stats?.chunks_generated ?? 0} chunks · ${(stats?.words_processed ?? 0).toLocaleString()} words`}
              </p>
            </div>
          </div>
          <a
            href={`${getApiUrl()}/api/export/jsonl`}
            download="dataset.jsonl"
          >
            <Button className="rounded-xl h-9 px-4 gap-2 text-xs" style={{ backgroundColor: "#c49a4a", color: "#1a1713" }}>
              <Download className="h-4 w-4" />
              Export LLM Dataset
            </Button>
          </a>
        </div>
      </motion.div>

      <div>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            visible: { transition: { staggerChildren: 0.04 } },
          }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {cards.map((c) => (
            <motion.div
              key={c.key}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
            >
              <MetricCard
                label={c.label}
                value={(stats as any)?.[c.key] ?? 0}
                icon={c.icon}
                color={c.color}
                loading={isLoading}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <CrawlActivityChart title="Crawl Activity" data={lineData} loading={isLoading} />
        <SystemHealthChart title="System Health" data={areaData} loading={isLoading} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border p-5 parchment-panel" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Recent Jobs</h3>
            {recentJobs && recentJobs.length > 0 && (
              <Link href="/jobs" className="text-xs flex items-center gap-1" style={{ color: "#c49a4a" }}>
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
          {!recentJobs || recentJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12" style={{ color: "var(--muted-foreground)" }}>
              <Activity className="h-8 w-8 mb-2 opacity-50" />
              <p className="text-sm">No jobs yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-b" style={{ borderColor: "var(--border)" }}>
                  <TableHead className="text-xs font-heading font-medium uppercase tracking-[0.15em]">URL</TableHead>
                  <TableHead className="text-xs font-heading font-medium uppercase tracking-[0.15em]">Status</TableHead>
                  <TableHead className="text-xs font-heading font-medium uppercase tracking-[0.15em] text-right">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentJobs.map((job) => (
                  <TableRow
                    key={job.id}
                    className="group transition-colors"
                    style={{ borderColor: "rgba(196, 154, 74, 0.08)" }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--muted)"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  >
                    <TableCell className="max-w-[300px] truncate font-mono text-xs" style={{ color: "var(--foreground)" }}>{job.url}</TableCell>
                    <TableCell>
                      <Badge className="border text-xs px-2 py-0.5" style={{
                        backgroundColor: job.status === "completed" ? "rgba(97, 114, 94, 0.15)" :
                          job.status === "running" ? "rgba(196, 154, 74, 0.15)" :
                          job.status === "queued" ? "rgba(161, 109, 59, 0.15)" :
                          "rgba(184, 92, 74, 0.15)",
                        color: job.status === "completed" ? "#61725e" :
                          job.status === "running" ? "#c49a4a" :
                          job.status === "queued" ? "#a16d3b" :
                          "#b85c4a",
                        borderColor: job.status === "completed" ? "rgba(97, 114, 94, 0.25)" :
                          job.status === "running" ? "rgba(196, 154, 74, 0.25)" :
                          job.status === "queued" ? "rgba(161, 109, 59, 0.25)" :
                          "rgba(184, 92, 74, 0.25)",
                      }}>
                        {job.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs tabular-nums" style={{ color: "var(--muted-foreground)" }}>
                      {new Date(job.created_at).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        <MetricsDonut title="Metrics Distribution" data={donutData} loading={isLoading} />
      </div>
    </motion.div>
  )
}
