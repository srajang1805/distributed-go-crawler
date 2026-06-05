import { useQuery } from "@tanstack/react-query"
import api from "@/lib/api"
import { validateArray } from "@/lib/api-config"
import type { CrawlJob } from "@/types"

export function useJobs() {
  return useQuery<CrawlJob[]>({
    queryKey: ["jobs"],
    queryFn: async (): Promise<CrawlJob[]> => {
      const { data } = await api.get("/jobs")
      return validateArray<CrawlJob>(data)
    },
    retry: 2,
    staleTime: 10_000,
  })
}
