"use client"

import { motion } from "framer-motion"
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

const statusStyles: Record<string, React.CSSProperties> = {
  queued: { backgroundColor: "rgba(161, 109, 59, 0.15)", color: "#a16d3b", borderColor: "rgba(161, 109, 59, 0.25)" },
  running: { backgroundColor: "rgba(196, 154, 74, 0.15)", color: "#c49a4a", borderColor: "rgba(196, 154, 74, 0.25)" },
  completed: { backgroundColor: "rgba(97, 114, 94, 0.15)", color: "#61725e", borderColor: "rgba(97, 114, 94, 0.25)" },
  failed: { backgroundColor: "rgba(184, 92, 74, 0.15)", color: "#b85c4a", borderColor: "rgba(184, 92, 74, 0.25)" },
}

export default function JobsPage() {
  const { data: jobs, isLoading } = useJobs()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-xl font-heading font-bold tracking-tight" style={{ color: "var(--foreground)" }}>Jobs</h1>
        <p className="text-sm mt-1" style={{ color: "var(--muted-foreground)" }}>
          {jobs?.length ?? 0} total
        </p>
      </div>

      <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
        <Table>
          <TableHeader>
            <TableRow style={{ borderColor: "var(--border)", backgroundColor: "var(--muted)" }}>
              <TableHead className="text-xs font-heading font-medium uppercase tracking-[0.15em]">Job ID</TableHead>
              <TableHead className="text-xs font-heading font-medium uppercase tracking-[0.15em]">URL</TableHead>
              <TableHead className="text-xs font-heading font-medium uppercase tracking-[0.15em]">Status</TableHead>
              <TableHead className="text-xs font-heading font-medium uppercase tracking-[0.15em] text-right">Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading &&
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i} style={{ borderColor: "var(--border)" }}>
                  {Array.from({ length: 4 }).map((_, j) => (
                    <TableCell key={j}>
                      <div className="h-4 w-full rounded animate-pulse" style={{ backgroundColor: "var(--muted)" }} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            {!isLoading && (!jobs || jobs.length === 0) && (
              <TableRow>
                <TableCell colSpan={4} className="py-16">
                  <div className="flex flex-col items-center justify-center" style={{ color: "var(--muted-foreground)" }}>
                    <ListChecks className="h-10 w-10 mb-3 opacity-30" />
                    <p className="text-sm font-medium">No jobs yet</p>
                    <p className="text-xs mt-1">Start a crawl to see it here</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {!isLoading && Array.isArray(jobs) &&
              jobs.map((job, idx) => (
                <motion.tr
                  key={job.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="group transition-colors"
                  style={{ borderColor: "rgba(196, 154, 74, 0.08)" }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--muted)"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                >
                  <TableCell className="font-mono text-xs" style={{ color: "var(--foreground)" }}>{job.id.slice(0, 8)}…</TableCell>
                  <TableCell className="max-w-[300px] truncate text-sm" style={{ color: "var(--foreground)" }}>{job.url}</TableCell>
                  <TableCell>
                    <Badge className="border text-xs px-2 py-0.5" style={statusStyles[job.status]}>
                      {job.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-xs tabular-nums" style={{ color: "var(--muted-foreground)" }}>
                    {new Date(job.created_at).toLocaleString()}
                  </TableCell>
                </motion.tr>
              ))}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  )
}
