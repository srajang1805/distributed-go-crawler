const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

export function getApiUrl(): string {
  return API_URL
}

export function logStartup(): void {
  if (typeof window === "undefined") return
  console.log("[Cartographer] Frontend started")
  console.log(`  API URL:     ${API_URL}`)
  console.log(`  Environment: ${process.env.NODE_ENV || "unknown"}`)
  console.log(`  Build Mode:  ${process.env.NODE_ENV === "production" ? "production" : "development"}`)
}

export function validateArray<T>(data: unknown, fallback: T[] = []): T[] {
  return Array.isArray(data) ? data : fallback
}

export function validateObject<T>(
  data: unknown,
  fallback: T,
): T {
  if (data && typeof data === "object" && !Array.isArray(data)) {
    return { ...fallback, ...data } as T
  }
  return fallback
}

export async function checkBackendHealth(): Promise<{
  reachable: boolean
  status: string
  error?: string
}> {
  try {
    const res = await fetch(`${API_URL}/health`, {
      method: "GET",
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) {
      return { reachable: false, status: "error", error: `HTTP ${res.status}` }
    }
    const body = await res.json()
    return { reachable: true, status: body.status || "unknown" }
  } catch (err: any) {
    return { reachable: false, status: "unreachable", error: err.message }
  }
}
