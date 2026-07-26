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
      className="fixed left-0 top-0 z-40 h-screen flex flex-col pt-3"
      style={{ backgroundColor: "var(--sidebar)" }}
    >
      <nav className="flex-1 overflow-y-auto p-2 space-y-5">
        {sections.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/35">
                {section.label}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href
                return (
                  <Link key={item.href} href={item.href} className="block group relative">
                    <div
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.95rem] transition-all duration-200",
                        active
                          ? "font-semibold"
                          : "text-sidebar-foreground/65 hover:text-sidebar-foreground hover:bg-sidebar-accent/40"
                      )}
                      style={active ? {
                        backgroundColor: "var(--sidebar-primary)",
                        color: "var(--sidebar-primary-foreground)",
                        boxShadow: "0 2px 8px rgba(99, 102, 241, 0.3)",
                      } : {}}
                    >
                      <item.icon className={cn("h-[18px] w-[18px] shrink-0 transition-transform duration-200", !active && "group-hover:scale-110")} />
                      {!collapsed && (
                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                          {item.label}
                        </motion.span>
                      )}
                    </div>
                    {collapsed && (
                      <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 z-50 rounded-md bg-foreground px-2.5 py-1.5 text-xs font-medium text-background opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 whitespace-nowrap shadow-lg">
                        {item.label}
                      </div>
                    )}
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
          className="flex items-center justify-center w-full rounded-lg py-2.5 transition-all duration-200 hover:bg-sidebar-accent/40 group"
          style={{ color: "var(--sidebar-foreground)" }}
        >
          {collapsed ? (
            <ChevronRight className="h-[18px] w-[18px] transition-transform duration-200 group-hover:translate-x-0.5" />
          ) : (
            <ChevronLeft className="h-[18px] w-[18px] transition-transform duration-200 group-hover:-translate-x-0.5" />
          )}
        </button>
      </div>
    </motion.aside>
  )
}
