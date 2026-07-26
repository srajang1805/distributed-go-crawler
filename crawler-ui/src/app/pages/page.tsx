"use client"

import { useState, useMemo } from "react"
import { usePages } from "@/hooks/usePages"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Search, Copy, Check, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

const PER_PAGE = 10

export default function PagesPage() {
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const { data: pages, isLoading } = usePages({ limit: 100 })

  const filtered = useMemo(() => {
    if (!Array.isArray(pages)) return []
    if (!search) return pages
    const q = search.toLowerCase()
    return pages.filter(
      (p) =>
        p.url.toLowerCase().includes(q) ||
        (p.title && p.title.toLowerCase().includes(q))
    )
  }, [pages, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const current = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const copyUrl = async (url: string, id: string) => {
    await navigator.clipboard.writeText(url)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">Pages</h1>
        <p className="text-sm mt-1 text-muted-foreground">
          {filtered.length} total
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by URL or title..."
          className="pl-9 h-10"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </div>

      <div className="rounded-xl border bg-card smooth-shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="text-xs font-semibold uppercase tracking-wider">URL</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Title</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Links</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Crawled At</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading &&
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 5 }).map((_, j) => (
                    <TableCell key={j}>
                      <div className="h-4 w-full rounded animate-pulse bg-muted" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            {!isLoading && current.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-16">
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <FileText className="h-10 w-10 mb-3 opacity-30" />
                    <p className="text-sm font-medium">
                      {search ? "No pages match your search" : "No pages crawled yet"}
                    </p>
                    <p className="text-xs mt-1">
                      {search ? "Try a different search term" : "Start a crawl to discover pages"}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {!isLoading &&
              current.map((p) => (
                <TableRow key={p.url} className="group">
                  <TableCell className="max-w-[280px] truncate font-mono text-xs text-foreground">{p.url}</TableCell>
                  <TableCell className="max-w-[200px] truncate text-sm text-foreground">{p.title || "—"}</TableCell>
                  <TableCell className="text-right tabular-nums text-foreground">{p.links_found}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(p.crawled_at).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => copyUrl(p.url, p.url)}
                    >
                      {copiedId === p.url ? (
                        <Check className="h-4 w-4 text-success" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                isActive={page > 1}
              />
            </PaginationItem>
            {Array.from({ length: totalPages }).map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  onClick={() => setPage(i + 1)}
                  isActive={page === i + 1}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                isActive={page < totalPages}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}
