"use client"

import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import api from "@/lib/api"
import { useJobs } from "@/hooks/useJobs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import { Badge } from "@/components/ui/badge"
import { Globe, ArrowRight, ListChecks, Loader2 } from "lucide-react"

const schema = z.object({
  url: z.string().url("Enter a valid URL"),
})

type FormData = z.infer<typeof schema>

export default function CrawlPage() {
  const router = useRouter()
  const { data: jobs } = useJobs()
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { url: "" },
  })

  const recentJobs = Array.isArray(jobs) ? jobs.slice(-3).reverse() : []

  const onSubmit = async (data: FormData) => {
    try {
      const res = await api.post("/crawl", data)
      toast.success("Crawl started", {
        description: `Job ID: ${res.data.job_id}`,
      })
      router.push("/jobs")
    } catch (err: any) {
      toast.error("Failed to start crawl", {
        description: err?.response?.data?.error || err.message,
      })
    }
  }

  return (
    <div className="max-w-2xl mx-auto pt-12 space-y-10">
      <div className="text-center">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mx-auto mb-4">
          <Globe className="h-7 w-7 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground mb-2">Start a New Crawl</h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Enter a URL to begin crawling. The crawler will follow links within the same domain.
        </p>
      </div>

      <div className="rounded-xl bg-card smooth-shadow p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex gap-3">
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Input
                        placeholder="https://example.com"
                        className="h-12 text-sm px-4"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                size="lg"
                className="h-12 px-6"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Crawl <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>

      {recentJobs && recentJobs.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Recent Crawls</h3>
          <div className="space-y-2">
            {recentJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between rounded-lg border bg-card px-4 py-3 smooth-shadow"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ListChecks className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="text-sm truncate text-foreground">{job.url}</span>
                </div>
                <Badge
                  className="text-xs shrink-0 ml-2 border"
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
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
