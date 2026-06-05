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
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/jobs", label: "Jobs", icon: ListChecks },
      { href: "/live", label: "Live View", icon: Radio },
      { href: "/pages", label: "Pages", icon: FileText },
      { href: "/graph", label: "Graph", icon: Network },
    ],
  },
  {
    label: "Actions",
    items: [
      { href: "/crawl", label: "Start Crawl", icon: PlayCircle },
    ],
  },
  {
    label: "Export",
    items: [
      { href: "/export-preview", label: "Data Preview", icon: FileJson },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/health", label: "Health", icon: Activity },
    ],
  },
]

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname()

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="fixed left-0 top-0 z-40 h-screen border-r overflow-hidden flex flex-col"
      style={{ borderColor: "var(--sidebar-border)", backgroundColor: "var(--sidebar)" }}
    >
      <nav className="flex-1 overflow-y-auto p-2 pt-3 space-y-5">
        {sections.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="px-3 pb-1 text-xs font-medium uppercase tracking-[0.12em]"
                style={{ color: "rgba(140, 126, 113, 0.5)" }}
              >
                {section.label}
              </motion.p>
            )}
                <div className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href
                return (
                  <Link key={item.href} href={item.href} className="block relative">
                    {active && (
                      <motion.div
                        layoutId="sidebar-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-md"
                        style={{ backgroundColor: "rgba(196, 154, 74, 0.12)" }}
                      />
                    )}
                    <div
                      className={cn(
                        "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors z-10 font-sans",
                        active
                          ? "font-medium"
                          : "hover:bg-muted/50"
                      )}
                      style={active ? { color: "#c49a4a" } : { color: "var(--sidebar-foreground)" }}
                    >
                      <item.icon className={cn("h-4 w-4 shrink-0")} style={active ? { color: "#c49a4a" } : { opacity: 0.7 }} />
                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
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

      <div className="border-t shrink-0 p-2" style={{ borderColor: "var(--sidebar-border)" }}>
        <div className="flex items-center gap-2">
          {!collapsed && (
            <div className="flex items-center justify-center w-8 h-8 rounded-md shrink-0" style={{ backgroundColor: "rgba(196, 154, 74, 0.08)" }}>
              <Network className="h-3.5 w-3.5" style={{ color: "#c49a4a" }} />
            </div>
          )}
          <button
            onClick={onToggle}
            className="flex items-center justify-center flex-1 rounded-md px-3 py-2 text-sm transition-colors"
            style={{ color: "var(--muted-foreground)" }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--sidebar-accent)"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </motion.aside>
  )
}
