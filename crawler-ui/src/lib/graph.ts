import type { CrawlResult } from "@/types"
import dagre from "dagre"

export function buildUrlTree(pages: CrawlResult[]) {
  const valid = pages.filter((p) => {
    try { new URL(p.url); return true }
    catch { return false }
  })

  if (valid.length === 0) return { nodes: [], edges: [] }

  const nodeMap = new Map<string, { url: string; title: string; links: number; depth: number }>()
  const childMap = new Map<string, Set<string>>()

  for (const p of valid) {
    const u = new URL(p.url)
    const path = u.pathname.replace(/\/$/, "") || "/"
    const depth = path === "/" ? 0 : path.split("/").length - 1
    nodeMap.set(p.url, { url: p.url, title: p.title || u.hostname, links: p.links_found, depth })
    childMap.set(p.url, new Set())
  }

  for (const p of valid) {
    const u = new URL(p.url)
    const path = u.pathname.replace(/\/$/, "") || "/"
    if (path === "/") continue

    const segments = path.split("/")
    for (let i = segments.length - 1; i >= 1; i--) {
      const parentPath = segments.slice(0, i).join("/") || "/"
      const parentUrl = `${u.protocol}//${u.hostname}${parentPath === "/" ? "" : parentPath}`
      if (nodeMap.has(parentUrl) && parentUrl !== p.url) {
        childMap.get(parentUrl)?.add(p.url)
        break
      }
    }
  }

  const roots = valid.filter((p) => {
    const u = new URL(p.url)
    const path = u.pathname.replace(/\/$/, "") || "/"
    if (path !== "/") {
      const segments = path.split("/")
      for (let i = segments.length - 1; i >= 1; i--) {
        const parentPath = segments.slice(0, i).join("/") || "/"
        const parentUrl = `${u.protocol}//${u.hostname}${parentPath === "/" ? "" : parentPath}`
        if (nodeMap.has(parentUrl)) return false
      }
    }
    return true
  })

  const nodes: any[] = []
  const edges: any[] = []
  const visited = new Set<string>()
  let nodeId = 0

  function traverse(url: string, parentId?: string) {
    if (visited.has(url)) return
    visited.add(url)
    const info = nodeMap.get(url)
    if (!info) return
    const id = `node-${nodeId++}`
    nodes.push({
      id,
      type: "crawlNode",
      position: { x: 0, y: 0 },
      data: { url: info.url, title: info.title, links: info.links, depth: info.depth, label: info.title },
    })
    if (parentId) edges.push({ id: `e-${parentId}-${id}`, source: parentId, target: id, type: "smoothstep", animated: true })
    const children = childMap.get(url)
    if (children) for (const child of children) traverse(child, id)
  }

  for (const root of roots) traverse(root.url)

  return { nodes, edges }
}

export function applyDagreLayout(nodes: any[], edges: any[]) {
  const g = new dagre.graphlib.Graph()
  g.setDefaultEdgeLabel(() => ({}))
  g.setGraph({ rankdir: "LR", nodesep: 60, ranksep: 100, marginx: 40, marginy: 40 })

  for (const node of nodes) g.setNode(node.id, { width: 180, height: 70 })
  for (const edge of edges) g.setEdge(edge.source, edge.target)

  dagre.layout(g)

  return nodes.map((node) => {
    const pos = g.node(node.id)
    return { ...node, position: { x: pos.x - 90, y: pos.y - 35 } }
  })
}
