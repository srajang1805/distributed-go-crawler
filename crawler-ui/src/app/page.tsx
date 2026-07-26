"use client"

import { useState } from "react"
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
import { Globe, Database, Activity, Clock, CheckCircle, XCircle, AlertTriangle, ArrowRight, PlayCircle, Network, Radio, Download, FileJson, Loader2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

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
    { label: "Pages Crawled", key: "pages_crawled", icon: Globe, color: "indigo" as const },
    { label: "DB Writes", key: "db_writes", icon: Database, color: "emerald" as const },
    { label: "Requests Made", key: "requests_made", icon: Activity, color: "indigo" as const },
    { label: "Robots Blocked", key: "robots_blocked", icon: XCircle, color: "red" as const },
    { label: "Robots Allowed", key: "robots_allowed", icon: CheckCircle, color: "emerald" as const },
    { label: "DB Errors", key: "db_errors", icon: AlertTriangle, color: "red" as const },
    { label: "Rate Limit Waits", key: "rate_limit_waits", icon: Clock, color: "amber" as const },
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
    <div className="space-y-8">
      {!isLoading && !hasData && (
        <div className="rounded-xl border bg-card p-8 text-center smooth-shadow">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 mx-auto mb-4">
            <PlayCircle className="h-6 w-6 text-primary" />
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-4">
            Demo Dataset
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">Get started with demo data</h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
            Instantly load documentation pages with realistic metadata, structured data, and chunked content. Explore the full pipeline without running a real crawl.
          </p>
          <Button
            onClick={handleSeed}
            disabled={seeding}
            size="lg"
          >
            {seeding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Database className="h-4 w-4" />
            )}
            {seeding ? "Loading..." : "Load Demo Dataset"}
          </Button>
        </div>
      )}

      <div className="rounded-xl border bg-card smooth-shadow p-6 lg:p-8">
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center gap-1.5 rounded-md bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-success" />
            Healthy
          </div>
        </div>
        <h1 className="text-[28px] lg:text-[34px] font-bold tracking-tight text-foreground mb-1">
          Crawl Intelligence
        </h1>
        <p className="text-sm text-muted-foreground mb-5">
          {stats?.pages_crawled ?? 0} pages crawled · {jobs?.length ?? 0} jobs
        </p>
        <div className="flex items-center gap-3">
          <Link href="/crawl">
            <Button size="sm">
              <PlayCircle className="h-3.5 w-3.5" />
              Start Crawl
            </Button>
          </Link>
          <Link href="/graph">
            <Button variant="outline" size="sm">
              <Network className="h-3.5 w-3.5" />
              Graph
            </Button>
          </Link>
          <Link href="/live">
            <Button variant="outline" size="sm">
              <Radio className="h-3.5 w-3.5" />
              Live
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-card smooth-shadow p-5">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground block mb-1">Last Crawl</span>
          {lastCrawlTime !== null ? (
            <p className="text-sm font-medium text-foreground">{lastCrawlTime === 0 ? "Just now" : `${lastCrawlTime} minutes ago`}</p>
          ) : (
            <p className="text-sm text-muted-foreground">No crawls yet</p>
          )}
        </div>
        <div className="rounded-xl bg-card smooth-shadow p-5">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground block mb-1">Database</span>
          <p className="text-sm font-medium text-foreground flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            Connected
          </p>
        </div>
        <div className="rounded-xl bg-card smooth-shadow p-5">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground block mb-1">Active Workers</span>
          <p className="text-sm font-medium text-foreground">{running > 0 ? `${running} active` : "Idle"}</p>
        </div>
        <div className="rounded-xl bg-card smooth-shadow p-5">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground block mb-1">Queue</span>
          <p className="text-sm font-medium text-foreground">{queued > 0 ? `${queued} pending` : "Empty"}</p>
        </div>
      </div>

      <div className="rounded-xl bg-card smooth-shadow p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10">
              <FileJson className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">LLM Dataset Export</h3>
              <p className="text-xs mt-0.5 text-muted-foreground">
                {isLoading ? "Loading..." : `${stats?.chunks_generated ?? 0} chunks · ${(stats?.words_processed ?? 0).toLocaleString()} words`}
              </p>
            </div>
          </div>
          <a href={`${getApiUrl()}/api/export/jsonl`} download="dataset.jsonl">
            <Button size="sm">
              <Download className="h-4 w-4" />
              Export LLM Dataset
            </Button>
          </a>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {cards.map((c) => (
          <MetricCard
            key={c.key}
            label={c.label}
            value={(stats as any)?.[c.key] ?? 0}
            icon={c.icon}
            color={c.color}
            loading={isLoading}
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <CrawlActivityChart title="Crawl Activity" data={lineData} loading={isLoading} />
        <SystemHealthChart title="System Health" data={areaData} loading={isLoading} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl bg-card smooth-shadow p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Recent Jobs</h3>
            {recentJobs && recentJobs.length > 0 && (
              <Link href="/jobs" className="text-xs flex items-center gap-1 text-primary hover:underline">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
          {!recentJobs || recentJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Activity className="h-8 w-8 mb-2 opacity-50" />
              <p className="text-sm">No jobs yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">URL</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">Status</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentJobs.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell className="max-w-[300px] truncate font-mono text-xs text-foreground">{job.url}</TableCell>
                    <TableCell>
                      <Badge
                        className="text-xs border"
                        style={{
                          backgroundColor:
                            job.status === "completed" ? "rgba(16, 185, 129, 0.1)" :
                            job.status === "running" ? "rgba(99, 102, 241, 0.1)" :
                            job.status === "queued" ? "rgba(245, 158, 11, 0.1)" :
                            "rgba(239, 68, 68, 0.1)",
                          color:
                            job.status === "completed" ? "#10b981" :
                            job.status === "running" ? "#6366f1" :
                            job.status === "queued" ? "#f59e0b" :
                            "#ef4444",
                          borderColor:
                            job.status === "completed" ? "rgba(16, 185, 129, 0.2)" :
                            job.status === "running" ? "rgba(99, 102, 241, 0.2)" :
                            job.status === "queued" ? "rgba(245, 158, 11, 0.2)" :
                            "rgba(239, 68, 68, 0.2)",
                        }}
                      >
                        {job.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs tabular-nums text-muted-foreground">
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
    </div>
  )
}
