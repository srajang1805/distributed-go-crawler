"use client"

import { useJobs } from "@/hooks/useJobs"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ListChecks } from "lucide-react"

export default function JobsPage() {
  const { data: jobs, isLoading } = useJobs()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">Jobs</h1>
        <p className="text-sm mt-1 text-muted-foreground">
          {jobs?.length ?? 0} total
        </p>
      </div>

      <div className="rounded-xl border bg-card smooth-shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Job ID</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">URL</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Status</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading &&
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 4 }).map((_, j) => (
                    <TableCell key={j}>
                      <div className="h-4 w-full rounded animate-pulse bg-muted" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            {!isLoading && (!jobs || jobs.length === 0) && (
              <TableRow>
                <TableCell colSpan={4} className="py-16">
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <ListChecks className="h-10 w-10 mb-3 opacity-30" />
                    <p className="text-sm font-medium">No jobs yet</p>
                    <p className="text-xs mt-1">Start a crawl to see it here</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {!isLoading && Array.isArray(jobs) &&
              jobs.map((job) => (
                <TableRow key={job.id}>
                  <TableCell className="font-mono text-xs text-foreground">{job.id.slice(0, 8)}...</TableCell>
                  <TableCell className="max-w-[300px] truncate text-sm text-foreground">{job.url}</TableCell>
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
      </div>
    </div>
  )
}
