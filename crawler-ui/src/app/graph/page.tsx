"use client"

import { useMemo, useState, useCallback, useEffect } from "react"
import { motion } from "framer-motion"
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  type Node,
  type Edge,
  type NodeProps,
} from "reactflow"
import "reactflow/dist/style.css"
import { usePages } from "@/hooks/usePages"
import { buildUrlTree, applyDagreLayout } from "@/lib/graph"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Globe, Link2, Activity } from "lucide-react"

function CrawlNode({ data }: NodeProps) {
  return (
    <div
      className="relative rounded-lg border-2 px-4 py-3 min-w-[170px] transition-shadow duration-200"
      style={{
        borderColor: "var(--border)",
        backgroundColor: "var(--card)",
        boxShadow: "0 2px 8px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)",
      }}
    >
      <Handle type="target" position={Position.Left} style={{ backgroundColor: "#c49a4a", width: 10, height: 10, border: "2px solid var(--card)" }} />
      <div className="flex items-center gap-2 mb-1.5">
        <Globe className="h-4 w-4 shrink-0" style={{ color: "#c49a4a" }} />
        <span
          className="text-base font-semibold truncate max-w-[140px]"
          style={{ color: "var(--foreground)" }}
          title={data.title}
        >
          {data.title}
        </span>
      </div>
      <div className="flex items-center gap-3 text-sm font-medium" style={{ color: "var(--muted-foreground)" }}>
        <span className="flex items-center gap-1">
          <Link2 className="h-3 w-3" />
          {data.links}
        </span>
        <span className="flex items-center gap-1">
          <Activity className="h-3 w-3" />
          d{data.depth}
        </span>
      </div>
      <Handle type="source" position={Position.Right} style={{ backgroundColor: "#c49a4a", width: 10, height: 10, border: "2px solid var(--card)" }} />
    </div>
  )
}

const nodeTypes = { crawlNode: CrawlNode }

export default function GraphPage() {
  const { data: pages, isLoading } = usePages({ limit: 200 })
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<any>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const treeData = useMemo(() => {
    const pageList = Array.isArray(pages) ? pages : []
    if (pageList.length === 0) return { nodes: [], edges: [] }
    const tree = buildUrlTree(pageList)
    if (tree.nodes.length === 0) return tree
    const laid = applyDagreLayout(tree.nodes, tree.edges)
    return { nodes: laid, edges: tree.edges }
  }, [pages])

  useEffect(() => {
    if (treeData.nodes.length > 0) {
      setNodes(treeData.nodes as any)
      setEdges(treeData.edges as any)
    }
  }, [treeData, setNodes, setEdges])

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelected(node.data)
    setSheetOpen(true)
  }, [])

  const filteredNodes = useMemo(() => {
    if (!search) return nodes
    const q = search.toLowerCase()
    return nodes.filter((n) => ((n.data as any)?.title ?? '').toLowerCase().includes(q) || ((n.data as any)?.url ?? '').toLowerCase().includes(q))
  }, [nodes, search])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-4 h-[calc(100vh-5rem)] flex flex-col"
    >
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-heading font-bold tracking-tight" style={{ color: "var(--foreground)" }}>Graph</h1>
          <p className="text-sm mt-1" style={{ color: "var(--muted-foreground)" }}>
            {treeData.nodes.length} pages · {treeData.edges.length} connections
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }} />
            <Input
              placeholder="Search…"
              className="pl-8 h-8 w-44 text-xs rounded-md"
              style={{ borderColor: "var(--input)", backgroundColor: "var(--background)" }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 rounded-lg border overflow-hidden graph-bg" style={{ borderColor: "var(--border)" }}>
        {isLoading || treeData.nodes.length === 0 ? (
          <div className="flex items-center justify-center h-full" style={{ color: "var(--muted-foreground)" }}>
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(196, 154, 74, 0.3)", borderTopColor: "#c49a4a" }} />
                <span className="text-sm">Loading…</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Activity className="h-8 w-8 opacity-30" />
                <p className="text-sm">No pages yet</p>
              </div>
            )}
          </div>
        ) : (
          <ReactFlow
            nodes={filteredNodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            minZoom={0.1}
            maxZoom={2}
            attributionPosition="bottom-left"
            defaultEdgeOptions={{
              style: { stroke: "rgba(196, 154, 74, 0.35)", strokeWidth: 2 },
            }}
          >
            <Background color="rgba(196, 154, 74, 0.06)" gap={24} />
            <Controls
              className="!rounded-md !border text-xs"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--card)",
                color: "var(--foreground)",
                fill: "var(--foreground)",
              }}
            />
            {mounted && (
              <MiniMap
                nodeColor={() => "#c49a4a"}
                maskColor="color-mix(in srgb, var(--background) 85%, transparent)"
                className="!rounded-md !border"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--card)",
                }}
              />
            )}
          </ReactFlow>
        )}
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-[380px]" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
          {selected ? (
            <>
              <SheetHeader className="mb-5">
                <div className="flex items-center gap-2 mb-1">
                  <Globe className="h-4 w-4" style={{ color: "#c49a4a" }} />
                  <SheetTitle className="text-sm font-heading font-semibold">Node</SheetTitle>
                </div>
              </SheetHeader>
              <div className="space-y-3">
                <div className="rounded-md border p-3" style={{ borderColor: "var(--border)" }}>
                  <span className="text-xs font-medium uppercase tracking-wider block mb-1" style={{ color: "var(--muted-foreground)" }}>URL</span>
                  <p className="text-sm font-mono break-all" style={{ color: "var(--foreground)" }}>{selected.url}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md border p-3" style={{ borderColor: "var(--border)" }}>
                    <span className="text-xs font-medium uppercase tracking-wider block mb-1" style={{ color: "var(--muted-foreground)" }}>Title</span>
                    <p className="text-sm" style={{ color: "var(--foreground)" }}>{selected.title}</p>
                  </div>
                  <div className="rounded-md border p-3" style={{ borderColor: "var(--border)" }}>
                    <span className="text-xs font-medium uppercase tracking-wider block mb-1" style={{ color: "var(--muted-foreground)" }}>Links</span>
                    <p className="text-sm tabular-nums" style={{ color: "var(--foreground)" }}>{selected.links}</p>
                  </div>
                </div>
                <div className="rounded-md border p-3" style={{ borderColor: "var(--border)" }}>
                  <span className="text-xs font-medium uppercase tracking-wider block mb-1" style={{ color: "var(--muted-foreground)" }}>Depth</span>
                  <p className="text-sm tabular-nums" style={{ color: "var(--foreground)" }}>Level {selected.depth}</p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-sm" style={{ color: "var(--muted-foreground)" }}>
              Select a node
            </div>
          )}
        </SheetContent>
      </Sheet>
    </motion.div>
  )
}
