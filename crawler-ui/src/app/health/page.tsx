"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { getApiUrl, checkBackendHealth } from "@/lib/api-config"
import { Activity, Globe, Database, CheckCircle, XCircle, Loader2 } from "lucide-react"

export default function HealthPage() {
  const [backend, setBackend] = useState<{ reachable: boolean; status: string; error?: string } | null>(null)
  const [dbStatus, setDbStatus] = useState<string>("checking…")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function check() {
      setLoading(true)
      const result = await checkBackendHealth()
      if (!cancelled) {
        setBackend(result)
        if (result.reachable) {
          try {
            const res = await fetch(`${getApiUrl()}/stats`, { signal: AbortSignal.timeout(5000) })
            if (res.ok) {
              const stats = await res.json()
              setDbStatus(stats.db_errors != null ? (stats.db_errors > 0 ? "errors" : "connected") : "unknown")
            } else {
              setDbStatus(`HTTP ${res.status}`)
            }
          } catch {
            setDbStatus("unreachable")
          }
        } else {
          setDbStatus("unknown")
        }
        setLoading(false)
      }
    }
    check()
    return () => { cancelled = true }
  }, [])

  const apiUrl = getApiUrl()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 max-w-2xl mx-auto pt-8"
    >
      <div>
        <h1 className="text-xl font-heading font-bold tracking-tight" style={{ color: "var(--foreground)" }}>Health</h1>
        <p className="text-sm mt-1" style={{ color: "var(--muted-foreground)" }}>System diagnostics</p>
      </div>

      <div className="rounded-xl border p-5 parchment-panel space-y-4" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="h-5 w-5" style={{ color: "#c49a4a" }} />
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Frontend</p>
              <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>Next.js {process.env.NODE_ENV}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium" style={{ backgroundColor: "rgba(97, 114, 94, 0.1)", color: "#61725e" }}>
            <CheckCircle className="h-3 w-3" />
            healthy
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5" style={{ color: "#c49a4a" }} />
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Backend API</p>
              <p className="text-xs font-mono" style={{ color: "var(--muted-foreground)" }}>{apiUrl}</p>
            </div>
          </div>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" style={{ color: "var(--muted-foreground)" }} />
          ) : backend?.reachable ? (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium" style={{ backgroundColor: "rgba(97, 114, 94, 0.1)", color: "#61725e" }}>
              <CheckCircle className="h-3 w-3" />
              {backend.status}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium" style={{ backgroundColor: "rgba(184, 92, 74, 0.1)", color: "#b85c4a" }}>
              <XCircle className="h-3 w-3" />
              {backend?.error || "unreachable"}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Database className="h-5 w-5" style={{ color: "#c49a4a" }} />
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Database</p>
              <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>PostgreSQL via backend</p>
            </div>
          </div>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" style={{ color: "var(--muted-foreground)" }} />
          ) : dbStatus === "connected" ? (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium" style={{ backgroundColor: "rgba(97, 114, 94, 0.1)", color: "#61725e" }}>
              <CheckCircle className="h-3 w-3" />
              connected
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium" style={{ backgroundColor: "rgba(184, 92, 74, 0.1)", color: "#b85c4a" }}>
              <XCircle className="h-3 w-3" />
              {dbStatus}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border p-5 parchment-panel" style={{ borderColor: "var(--border)" }}>
        <h3 className="text-sm font-heading font-medium mb-3" style={{ color: "var(--foreground)" }}>Configuration</h3>
        <div className="space-y-2 text-sm font-mono">
          <div className="flex justify-between">
            <span style={{ color: "var(--muted-foreground)" }}>API URL</span>
            <span style={{ color: "var(--foreground)" }}>{apiUrl}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--muted-foreground)" }}>Environment</span>
            <span style={{ color: "var(--foreground)" }}>{process.env.NODE_ENV || "unknown"}</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
