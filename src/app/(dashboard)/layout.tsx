
"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { TopNav } from "@/components/layout/top-nav"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isLessonView = pathname.includes("/lessons/")
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  // Auto-collapse logic is handled by SidebarProvider's internal state
  // We just ensure the root layout is consistent

  if (!mounted) {
    return (
      <div className="flex min-h-screen w-full bg-background animate-pulse" />
    )
  }

  return (
    <SidebarProvider defaultOpen={!isLessonView}>
      <div className="flex min-h-screen w-full bg-background overflow-hidden">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1 overflow-hidden">
          {!isLessonView && <TopNav />}
          <main className="flex-1 overflow-y-auto p-3 md:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
