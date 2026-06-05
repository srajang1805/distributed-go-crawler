"use client"

import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { motion } from "framer-motion"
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
import { Globe, ArrowRight, ListChecks } from "lucide-react"

const schema = z.object({
  url: z.string().url("Enter a valid URL"),
})

type FormData = z.infer<typeof schema>

const statusStyles: Record<string, React.CSSProperties> = {
  queued: { backgroundColor: "rgba(161, 109, 59, 0.15)", color: "#a16d3b", borderColor: "rgba(161, 109, 59, 0.25)" },
  running: { backgroundColor: "rgba(196, 154, 74, 0.15)", color: "#c49a4a", borderColor: "rgba(196, 154, 74, 0.25)" },
  completed: { backgroundColor: "rgba(97, 114, 94, 0.15)", color: "#61725e", borderColor: "rgba(97, 114, 94, 0.25)" },
  failed: { backgroundColor: "rgba(184, 92, 74, 0.15)", color: "#b85c4a", borderColor: "rgba(184, 92, 74, 0.25)" },
}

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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div className="text-center max-w-2xl mx-auto pt-8 pb-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-center gap-2 mb-4"
        >
          <div
            className="flex items-center justify-center w-12 h-12 rounded-2xl"
            style={{ backgroundColor: "rgba(196, 154, 74, 0.1)" }}
          >
            <Globe className="h-6 w-6" style={{ color: "#c49a4a" }} />
          </div>
        </motion.div>
        <h1 className="font-heading text-[32px] font-bold tracking-tight leading-none mb-2" style={{ color: "var(--foreground)" }}>New Crawl</h1>
        <p className="text-sm max-w-md mx-auto" style={{ color: "var(--muted-foreground)" }}>
          Enter a URL to begin crawling.
        </p>
      </div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="max-w-xl mx-auto"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex gap-2">
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Input
                        placeholder="https://example.com"
                        className="h-12 text-sm px-4 rounded-xl"
                        style={{ borderColor: "var(--border)", backgroundColor: "var(--muted)" }}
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
                className="h-12 px-6 rounded-xl"
                style={{ backgroundColor: "#c49a4a", color: "#1a1713" }}
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <div className="w-4 h-4 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(26, 23, 19, 0.3)", borderTopColor: "#1a1713" }} />
                ) : (
                  <>
                    Crawl <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </motion.div>

      {recentJobs && recentJobs.length > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="max-w-xl mx-auto pt-4"
        >
          <h3 className="text-xs font-heading font-medium uppercase tracking-[0.15em] mb-3" style={{ color: "var(--muted-foreground)" }}>Recent Crawls</h3>
          <div className="space-y-2">
            {recentJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between rounded-lg border px-4 py-3"
                style={{ borderColor: "rgba(196, 154, 74, 0.1)", backgroundColor: "var(--card)" }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ListChecks className="h-4 w-4 shrink-0" style={{ color: "var(--muted-foreground)" }} />
                  <span className="text-sm truncate" style={{ color: "var(--foreground)" }}>{job.url}</span>
                </div>
                <Badge className="border text-xs px-2 py-0.5 shrink-0 ml-2" style={statusStyles[job.status]}>
                  {job.status}
                </Badge>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
