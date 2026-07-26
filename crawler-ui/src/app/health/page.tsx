"use client"

import { useState, useEffect } from "react"
import { getApiUrl, checkBackendHealth } from "@/lib/api-config"
import { Activity, Globe, Database, CheckCircle, XCircle, Loader2 } from "lucide-react"

export default function HealthPage() {
  const [backend, setBackend] = useState<{ reachable: boolean; status: string; error?: string } | null>(null)
  const [dbStatus, setDbStatus] = useState<string>("checking...")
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
    <div className="max-w-2xl mx-auto pt-10 space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">System Health</h1>
        <p className="text-sm mt-1 text-muted-foreground">Diagnostics and configuration overview</p>
      </div>

      <div className="rounded-xl border bg-card smooth-shadow p-5 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">Frontend</p>
              <p className="text-xs text-muted-foreground">Next.js {process.env.NODE_ENV}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-md bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
            <CheckCircle className="h-3 w-3" />
            healthy
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">Backend API</p>
              <p className="text-xs font-mono text-muted-foreground">{apiUrl}</p>
            </div>
          </div>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : backend?.reachable ? (
            <div className="flex items-center gap-1.5 rounded-md bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
              <CheckCircle className="h-3 w-3" />
              {backend.status}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 rounded-md bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
              <XCircle className="h-3 w-3" />
              {backend?.error || "unreachable"}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Database className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">Database</p>
              <p className="text-xs text-muted-foreground">PostgreSQL via backend</p>
            </div>
          </div>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : dbStatus === "connected" ? (
            <div className="flex items-center gap-1.5 rounded-md bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
              <CheckCircle className="h-3 w-3" />
              connected
            </div>
          ) : (
            <div className="flex items-center gap-1.5 rounded-md bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
              <XCircle className="h-3 w-3" />
              {dbStatus}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border bg-card smooth-shadow p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">Configuration</h3>
        <div className="space-y-2 text-sm font-mono">
          <div className="flex justify-between">
            <span className="text-muted-foreground">API URL</span>
            <span className="text-foreground">{apiUrl}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Environment</span>
            <span className="text-foreground">{process.env.NODE_ENV || "unknown"}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
