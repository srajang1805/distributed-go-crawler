"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  ListChecks,
  FileText,
  PlayCircle,
  Network,
  Radio,
  FileJson,
  Activity,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

const sections = [
  {
    label: "Overview",
    items: [{ href: "/", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Crawling",
    items: [
      { href: "/jobs", label: "Jobs", icon: ListChecks },
      { href: "/live", label: "Live View", icon: Radio },
      { href: "/pages", label: "Pages", icon: FileText },
      { href: "/graph", label: "Graph", icon: Network },
      { href: "/crawl", label: "Start Crawl", icon: PlayCircle },
    ],
  },
  {
    label: "Data",
    items: [{ href: "/export-preview", label: "Export Preview", icon: FileJson }],
  },
  {
    label: "System",
    items: [{ href: "/health", label: "Health", icon: Activity }],
  },
]

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname()

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="fixed left-0 top-0 z-40 h-screen flex flex-col"
      style={{ backgroundColor: "var(--sidebar)" }}
    >
      <div className="flex items-center h-14 px-4 shrink-0" style={{ borderBottom: "1px solid var(--sidebar-border)" }}>
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-md" style={{ backgroundColor: "var(--sidebar-primary)" }}>
            <Network className="h-3.5 w-3.5" style={{ color: "var(--sidebar-primary-foreground)" }} />
          </div>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-sm font-semibold tracking-tight"
              style={{ color: "var(--sidebar-foreground)" }}
            >
              Crawler
            </motion.span>
          )}
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-4">
        {sections.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/40">
                {section.label}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href
                return (
                  <Link key={item.href} href={item.href} className="block">
                    <div
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                        active
                          ? "font-medium"
                          : "hover:bg-sidebar-accent/50 text-sidebar-foreground/70 hover:text-sidebar-foreground"
                      )}
                      style={active ? { backgroundColor: "var(--sidebar-primary)", color: "var(--sidebar-primary-foreground)" } : {}}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && (
                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                          {item.label}
                        </motion.span>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 p-2" style={{ borderTop: "1px solid var(--sidebar-border)" }}>
        <button
          onClick={onToggle}
          className="flex items-center justify-center w-full rounded-lg py-2 text-sm transition-colors hover:bg-sidebar-accent/50"
          style={{ color: "var(--sidebar-foreground)" }}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
    </motion.aside>
  )
}
