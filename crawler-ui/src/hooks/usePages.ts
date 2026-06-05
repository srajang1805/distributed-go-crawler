import { useQuery } from "@tanstack/react-query"
import api from "@/lib/api"
import { validateArray } from "@/lib/api-config"
import type { CrawlResult } from "@/types"

interface UsePagesOptions {
  limit?: number
  offset?: number
}

export function usePages({ limit = 100, offset = 0 }: UsePagesOptions = {}) {
  return useQuery<CrawlResult[]>({
    queryKey: ["pages", limit, offset],
    queryFn: async (): Promise<CrawlResult[]> => {
      const { data } = await api.get("/pages", { params: { limit, offset } })
      return validateArray<CrawlResult>(data)
    },
    retry: 2,
    staleTime: 10_000,
  })
}


