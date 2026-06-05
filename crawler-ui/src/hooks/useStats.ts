import { useQuery } from "@tanstack/react-query"
import api from "@/lib/api"
import { validateObject } from "@/lib/api-config"
import type { Stats } from "@/types"

const statsFallback: Stats = {
  pages_crawled: 0,
  db_writes: 0,
  db_errors: 0,
  robots_allowed: 0,
  robots_blocked: 0,
  requests_made: 0,
  rate_limit_waits: 0,
  chunks_generated: 0,
  words_processed: 0,
}

export function useStats() {
  return useQuery<Stats>({
    queryKey: ["stats"],
    queryFn: async (): Promise<Stats> => {
      const { data } = await api.get("/stats")
      return validateObject(data, statsFallback)
    },
    retry: 2,
    staleTime: 10_000,
  })
}
