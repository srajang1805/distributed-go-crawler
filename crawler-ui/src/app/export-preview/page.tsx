"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useQuery } from "@tanstack/react-query"
import api from "@/lib/api"
import { validateArray, validateObject } from "@/lib/api-config"
import type { PreviewListResponse, DocDetail } from "@/types"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import {
  FileJson, Download, Search, Globe, FileText, Hash, Info, Code, Tags, Share2, MessageCircle, Braces, Loader2, AlertTriangle
} from "lucide-react"

function parseMetadata(detail: DocDetail) {
  try { return JSON.parse(detail.metadata_json) } catch { return null }
}

function parseStructured(detail: DocDetail) {
  try { return JSON.parse(detail.structured_json) } catch { return null }
}

function formatNumber(n: number) {
  return n.toLocaleString()
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ")
}

export default function ExportPreviewPage() {
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState("metadata")

  const { data: listData, isLoading: listLoading } = useQuery<PreviewListResponse>({
    queryKey: ["export-preview-list"],
    queryFn: async () => {
      const { data } = await api.get("/api/export/preview")
      if (!data || typeof data !== "object") {
        return { documents: [], total: 0, total_pages: 0, total_chunks: 0, total_words: 0, structured_count: 0 }
      }
      return validateObject(data as Record<string, unknown>, {
        documents: [],
        total: 0,
        total_pages: 0,
        total_chunks: 0,
        total_words: 0,
        structured_count: 0,
      }) as unknown as PreviewListResponse
    },
  })

  const { data: detail, isLoading: detailLoading, isError: detailError } = useQuery<DocDetail | null>({
    queryKey: ["export-preview-detail", selectedUrl],
    queryFn: async () => {
      if (!selectedUrl) return null
      const { data } = await api.get("/api/export/preview/detail", { params: { url: selectedUrl } })
      if (!data || typeof data !== "object") return null
      return data as DocDetail
    },
    enabled: !!selectedUrl,
  })

  const docList = Array.isArray(listData?.documents) ? listData!.documents : []
  const filtered = docList.filter((d) => {
    if (!search) return true
    const q = search.toLowerCase()
    return d.title?.toLowerCase().includes(q) || d.url.toLowerCase().includes(q)
  })

  const metadata = detail ? parseMetadata(detail) : null
  const structured = detail ? parseStructured(detail) : null

  const tabs = [
    { id: "metadata", label: "Metadata", icon: Info },
    { id: "content", label: "Extracted Content", icon: FileText },
    { id: "structured", label: "Structured Data", icon: Code },
    { id: "chunks", label: "Chunks", icon: Hash },
    { id: "export", label: "Export JSON", icon: FileJson },
  ]

  const renderMetadata = () => {
    if (!metadata) return <p className="text-sm py-8 text-center" style={{ color: "var(--muted-foreground)" }}>No metadata available</p>
    return (
      <div className="space-y-3">
        {[
          { label: "Description", value: metadata.description, icon: Info },
          { label: "Canonical URL", value: metadata.canonical, icon: Globe },
          { label: "Language", value: metadata.language, icon: Tags },
        ].map((item) => (
          <div key={item.label} className="rounded-lg border p-3" style={{ borderColor: "rgba(196, 154, 74, 0.12)" }}>
            <div className="flex items-center gap-2 mb-1">
              <item.icon className="h-3 w-3" style={{ color: "var(--muted-foreground)" }} />
              <span className="text-xs font-heading font-medium uppercase tracking-[0.15em]" style={{ color: "var(--muted-foreground)" }}>{item.label}</span>
            </div>
            <p className="text-sm break-all" style={{ color: "var(--foreground)" }}>{item.value || <span className="italic" style={{ color: "var(--muted-foreground)" }}>Not set</span>}</p>
          </div>
        ))}
      </div>
    )
  }

  const renderContent = () => {
    if (!detail?.content) return <p className="text-sm py-8 text-center" style={{ color: "var(--muted-foreground)" }}>No extracted content</p>
    return (
      <div className="rounded-lg border p-4 max-h-[500px] overflow-y-auto" style={{ borderColor: "rgba(196, 154, 74, 0.12)" }}>
        <pre className="text-xs leading-relaxed whitespace-pre-wrap font-sans" style={{ color: "var(--foreground)" }}>{detail.content.slice(0, 10000)}</pre>
        {detail.content.length > 10000 && (
          <p className="text-xs mt-2" style={{ color: "var(--muted-foreground)" }}>Showing first 10,000 of {formatNumber(detail.content.length)} characters</p>
        )}
      </div>
    )
  }

  const renderStructuredData = () => {
    if (!structured) return <p className="text-sm py-8 text-center" style={{ color: "var(--muted-foreground)" }}>No structured data found</p>

    const sections: { label: string; icon: any; data: any }[] = [
      { label: "JSON-LD", icon: Braces, data: structured.jsonLd },
      { label: "Open Graph", icon: Share2, data: structured.openGraph },
      { label: "Twitter Cards", icon: MessageCircle, data: structured.twitterCards },
      { label: "Meta Tags", icon: Tags, data: structured.metaTags },
    ]

    const hasAny = sections.some((s) => s.data && (Array.isArray(s.data) ? s.data.length > 0 : Object.keys(s.data).length > 0))
    if (!hasAny) return <p className="text-sm py-8 text-center" style={{ color: "var(--muted-foreground)" }}>No structured data found</p>

    return (
      <div className="space-y-4">
        {sections.map((section) => {
          const isEmpty = !section.data || (Array.isArray(section.data) ? section.data.length === 0 : Object.keys(section.data).length === 0)
          if (isEmpty) return null
          return (
            <div key={section.label}>
              <h4 className="text-xs font-heading font-medium mb-2 flex items-center gap-1.5" style={{ color: "var(--foreground)" }}>
                <section.icon className="h-3 w-3" style={{ color: "#c49a4a" }} />
                {section.label}
              </h4>
              <div className="rounded-lg border p-3 max-h-[300px] overflow-y-auto" style={{ borderColor: "rgba(196, 154, 74, 0.12)" }}>
                <pre className="text-xs font-mono whitespace-pre-wrap" style={{ color: "var(--foreground)" }}>{JSON.stringify(section.data, null, 2)}</pre>
              </div>
            </div>
          )
        })}
        {structured.nextData && Object.keys(structured.nextData).length > 0 && (
          <div>
            <h4 className="text-xs font-heading font-medium mb-2 flex items-center gap-1.5" style={{ color: "var(--foreground)" }}>
              <Code className="h-3 w-3" style={{ color: "#c49a4a" }} />
              Next.js Data
            </h4>
            <div className="rounded-lg border p-3 max-h-[300px] overflow-y-auto" style={{ borderColor: "rgba(196, 154, 74, 0.12)" }}>
              <pre className="text-xs font-mono whitespace-pre-wrap" style={{ color: "var(--foreground)" }}>{JSON.stringify(structured.nextData, null, 2)}</pre>
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderChunks = () => {
    if (!detail?.chunks || detail.chunks.length === 0) return <p className="text-sm py-8 text-center" style={{ color: "var(--muted-foreground)" }}>No chunks available</p>
    return (
      <div className="space-y-3">
        {detail.chunks.map((chunk) => (
          <Card key={`${chunk.chunk_id}`} size="sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs flex items-center gap-2" style={{ color: "var(--foreground)" }}>
                  <Hash className="h-3 w-3" style={{ color: "#c49a4a" }} />
                  Chunk {chunk.chunk_id}
                  {chunk.heading && (
                    <span className="font-normal" style={{ color: "var(--muted-foreground)" }}>— {chunk.heading}</span>
                  )}
                </CardTitle>
                <Badge variant="outline" className="text-xs">{chunk.word_count} words</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs leading-relaxed line-clamp-3" style={{ color: "var(--muted-foreground)" }}>{chunk.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const renderExport = () => {
    if (!detail) return null
    const chunks = Array.isArray(detail.chunks) ? detail.chunks : []
    const fullObj = {
      url: detail.url,
      title: detail.title,
      crawl_timestamp: detail.crawl_timestamp,
      word_count: detail.word_count,
      chunk_count: detail.chunk_count,
      metadata: metadata,
      structuredData: structured,
      chunks: chunks,
    }
    const jsonStr = JSON.stringify(fullObj, null, 2)
    const jsonlStr = chunks.map((c) => JSON.stringify(c)).join("\n")

    const downloadFile = (content: string, filename: string, mime: string) => {
      const blob = new Blob([content], { type: mime })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl text-xs gap-2"
            onClick={() => downloadFile(jsonStr, `${detail.title || "document"}.json`, "application/json")}
          >
            <Download className="h-3 w-3" />
            Download JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl text-xs gap-2"
            onClick={() => downloadFile(jsonlStr, `${detail.title || "document"}.jsonl`, "application/jsonl")}
          >
            <Download className="h-3 w-3" />
            Download JSONL
          </Button>
        </div>
        <div className="rounded-lg border p-3 max-h-[400px] overflow-y-auto" style={{ borderColor: "rgba(196, 154, 74, 0.12)" }}>
          <pre className="text-xs font-mono whitespace-pre-wrap" style={{ color: "var(--foreground)" }}>{jsonStr}</pre>
        </div>
      </div>
    )
  }

  const renderTabContent = () => {
    if (!detail) return null
    switch (activeTab) {
      case "metadata": return renderMetadata()
      case "content": return renderContent()
      case "structured": return renderStructuredData()
      case "chunks": return renderChunks()
      case "export": return renderExport()
      default: return null
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 h-[calc(100vh-5rem)] flex flex-col"
    >
      <div>
        <h1 className="text-xl font-heading font-bold tracking-tight" style={{ color: "var(--foreground)" }}>Export Preview</h1>
        <p className="text-sm mt-1" style={{ color: "var(--muted-foreground)" }}>
          {listData
            ? `${formatNumber(listData.total_pages)} documents · ${formatNumber(listData.total_chunks)} chunks`
            : "Browse processed documents"}
        </p>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        <div className="w-72 shrink-0 flex flex-col gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }} />
            <Input
              placeholder="Search documents…"
              className="pl-9 h-9 text-sm rounded-md"
              style={{ borderColor: "var(--input)", backgroundColor: "var(--background)" }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex-1 overflow-y-auto space-y-1">
            {listLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-5 w-5 animate-spin" style={{ color: "var(--muted-foreground)" }} />
              </div>
            ) : filtered.length === 0 ? (
              <p className="text-sm py-8 text-center" style={{ color: "var(--muted-foreground)" }}>
                {search ? "No matches" : "No documents yet"}
              </p>
            ) : (
              filtered.map((doc) => (
                <button
                  key={doc.url}
                  onClick={() => setSelectedUrl(doc.url)}
                  className={cn(
                    "w-full text-left rounded-lg border px-3 py-2.5 transition-colors"
                  )}
                  style={{
                    borderColor: selectedUrl === doc.url ? "rgba(196, 154, 74, 0.3)" : "rgba(196, 154, 74, 0.1)",
                    backgroundColor: selectedUrl === doc.url ? "rgba(196, 154, 74, 0.06)" : "transparent",
                  }}
                  onMouseEnter={(e) => { if (selectedUrl !== doc.url) e.currentTarget.style.backgroundColor = "var(--muted)"; }}
                  onMouseLeave={(e) => { if (selectedUrl !== doc.url) e.currentTarget.style.backgroundColor = "transparent"; }}
                >
                  <p className="text-xs font-medium truncate mb-1" style={{ color: "var(--foreground)" }}>{doc.title || "Untitled"}</p>
                  <p className="text-xs truncate font-mono" style={{ color: "var(--muted-foreground)" }}>{doc.url}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Badge variant="outline" className="text-xs">{doc.word_count} words</Badge>
                    <Badge variant="outline" className="text-xs">{doc.chunk_count} chunks</Badge>
                    {doc.has_structured && (
                      <Badge variant="outline" className="text-xs" style={{ color: "#c49a4a", borderColor: "rgba(196, 154, 74, 0.25)" }}>Structured</Badge>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="flex-1 rounded-xl border p-5 parchment-panel overflow-y-auto" style={{ borderColor: "var(--border)" }}>
          {!selectedUrl ? (
            <div className="flex flex-col items-center justify-center h-full" style={{ color: "var(--muted-foreground)" }}>
              <FileJson className="h-12 w-12 mb-3 opacity-20" />
              <p className="text-sm">Select a document from the left to preview</p>
              <p className="text-xs mt-1 opacity-60">Browse processed documents, inspect metadata, structured data, and chunks</p>
            </div>
          ) : detailLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-6 w-6 animate-spin" style={{ color: "var(--muted-foreground)" }} />
            </div>
          ) : detailError ? (
            <div className="flex flex-col items-center justify-center h-full" style={{ color: "var(--muted-foreground)" }}>
              <AlertTriangle className="h-8 w-8 mb-2 opacity-30" />
              <p className="text-sm">Failed to load document</p>
              <p className="text-xs mt-1 opacity-60">The API request failed. Check that the backend is running and the document exists.</p>
            </div>
          ) : !detail ? (
            <div className="flex flex-col items-center justify-center h-full" style={{ color: "var(--muted-foreground)" }}>
              <AlertTriangle className="h-8 w-8 mb-2 opacity-30" />
              <p className="text-sm">Document not found</p>
              <p className="text-xs mt-1 opacity-60">No processed document exists at this URL. Start a crawl to create one.</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Globe className="h-4 w-4 shrink-0" style={{ color: "#c49a4a" }} />
                    <span className="text-xs font-medium" style={{ color: "var(--foreground)" }}>{detail.title || "Untitled"}</span>
                  </div>
                  <p className="text-xs font-mono truncate" style={{ color: "var(--muted-foreground)" }}>{detail.url}</p>
                </div>
                <Badge variant="outline" className="text-xs shrink-0 ml-3">
                  {formatNumber(detail.word_count)} words · {detail.chunk_count} chunks
                </Badge>
              </div>

              <div className="flex items-center gap-1 border-b pb-1" style={{ borderColor: "rgba(196, 154, 74, 0.12)" }}>
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-2 text-xs font-heading font-medium rounded-t-lg transition-colors"
                    )}
                    style={{
                      color: activeTab === tab.id ? "#c49a4a" : "var(--muted-foreground)",
                      borderBottom: activeTab === tab.id ? "2px solid #c49a4a" : "2px solid transparent",
                    }}
                  >
                    <tab.icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15 }}
                >
                  {renderTabContent()}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
