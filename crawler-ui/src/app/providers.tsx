"use client"

import { useState, useEffect, createContext, useContext } from "react"
import { logStartup } from "@/lib/api-config"
import { QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "next-themes"
import { AnimatePresence } from "framer-motion"
import { Toaster } from "@/components/ui/sonner"
import { getQueryClient } from "@/lib/query-client"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"

const SidebarContext = createContext({ collapsed: false })

export function useSidebar() {
  return useContext(SidebarContext)
}

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient()
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => { logStartup() }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem
        disableTransitionOnChange
      >
        <SidebarContext.Provider value={{ collapsed }}>
          <div className="flex min-h-screen">
            <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
            <div
              className="flex flex-1 flex-col transition-all duration-200 ease-in-out"
              style={{ paddingLeft: collapsed ? 64 : 240 }}
            >
              <Header />
              <main className="flex-1 p-4 lg:p-6">
                <AnimatePresence mode="wait">
                  {children}
                </AnimatePresence>
              </main>
            </div>
          </div>
        </SidebarContext.Provider>
        <Toaster richColors />
      </ThemeProvider>
    </QueryClientProvider>
  )
}
