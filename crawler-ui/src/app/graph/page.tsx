"use client"

import { useMemo, useState, useCallback, useEffect } from "react"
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
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Search, Globe, Link2, Activity, Loader2 } from "lucide-react"

function CrawlNode({ data }: NodeProps) {
  return (
    <div
      className="relative rounded-lg border bg-card px-4 py-3 min-w-[170px] transition-shadow duration-200 hover:shadow-md"
      style={{
        borderColor: "var(--border)",
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
      }}
    >
      <Handle type="target" position={Position.Left} style={{ backgroundColor: "#6366f1", width: 10, height: 10, border: "2px solid var(--card)" }} />
      <div className="flex items-center gap-2 mb-1.5">
        <Globe className="h-4 w-4 shrink-0 text-primary" />
        <span className="text-sm font-semibold truncate max-w-[140px] text-foreground" title={data.title}>
          {data.title}
        </span>
      </div>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Link2 className="h-3 w-3" />
          {data.links}
        </span>
        <span className="flex items-center gap-1">
          <Activity className="h-3 w-3" />
          d{data.depth}
        </span>
      </div>
      <Handle type="source" position={Position.Right} style={{ backgroundColor: "#6366f1", width: 10, height: 10, border: "2px solid var(--card)" }} />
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
    return nodes.filter((n) => ((n.data as any)?.title ?? "").toLowerCase().includes(q) || ((n.data as any)?.url ?? "").toLowerCase().includes(q))
  }, [nodes, search])

  return (
    <div className="space-y-4 h-[calc(100vh-5rem)] flex flex-col">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Graph</h1>
          <p className="text-sm mt-1 text-muted-foreground">
            {treeData.nodes.length} pages · {treeData.edges.length} connections
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search..."
            className="pl-8 h-8 w-48 text-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 rounded-xl border bg-card smooth-shadow overflow-hidden">
        {isLoading || treeData.nodes.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="text-sm">Loading...</span>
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
              style: { stroke: "rgba(99, 102, 241, 0.3)", strokeWidth: 2 },
            }}
          >
            <Background color="var(--border)" gap={24} />
            <Controls
              className="!rounded-lg !border !shadow-sm"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--card)",
              }}
            />
            {mounted && (
              <MiniMap
                nodeColor={() => "#6366f1"}
                maskColor="color-mix(in srgb, var(--background) 85%, transparent)"
                className="!rounded-lg !border"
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
        <SheetContent className="w-[380px]">
          {selected ? (
            <>
              <SheetHeader className="mb-5">
                <div className="flex items-center gap-2 mb-1">
                  <Globe className="h-4 w-4 text-primary" />
                  <SheetTitle className="text-sm font-semibold">Node Details</SheetTitle>
                </div>
              </SheetHeader>
              <div className="space-y-3">
                <div className="rounded-lg border p-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">URL</span>
                  <p className="text-sm font-mono break-all text-foreground">{selected.url}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border p-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">Title</span>
                    <p className="text-sm text-foreground">{selected.title}</p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">Links</span>
                    <p className="text-sm tabular-nums text-foreground">{selected.links}</p>
                  </div>
                </div>
                <div className="rounded-lg border p-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">Depth</span>
                  <p className="text-sm tabular-nums text-foreground">Level {selected.depth}</p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
              Select a node
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
