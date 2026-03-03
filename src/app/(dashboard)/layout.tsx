"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { TopNav } from "@/components/layout/top-nav"
import { Button } from "@/components/ui/button"
import { Radio } from "lucide-react"
import Link from "next/link"
import { useUser, useAuth } from "@/firebase"
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isLessonView = pathname.includes("/lessons/")
  const isLiveView = pathname.startsWith("/live")
  const [mounted, setMounted] = React.useState(false)
  const { user, isUserLoading } = useUser()
  const auth = useAuth()

  React.useEffect(() => {
    setMounted(true)
  }, [])

  // Global background auth check for first-time visitors
  React.useEffect(() => {
    if (!isUserLoading && !user && auth) {
      initiateAnonymousSignIn(auth)
    }
  }, [user, isUserLoading, auth])

  if (!mounted) {
    return (
      <div className="flex min-h-screen w-full bg-background animate-pulse" />
    )
  }

  return (
    <SidebarProvider defaultOpen={!isLessonView && !isLiveView}>
      <div className="flex min-h-screen w-full bg-background overflow-hidden relative">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1 overflow-hidden">
          {!isLessonView && <TopNav />}
          <main className="flex-1 overflow-y-auto p-3 md:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto pb-24 md:pb-8">
              {children}
            </div>
          </main>
        </SidebarInset>

        {/* Global Floating Go Live Button */}
        {!isLiveView && !isLessonView && (
          <Button 
            asChild
            className="fixed bottom-6 right-6 h-14 w-14 sm:h-16 sm:w-auto sm:px-6 rounded-full shadow-2xl shadow-primary/40 z-[99] group hover:scale-105 transition-all"
          >
            <Link href="/live">
              <Radio className="h-6 w-6 sm:mr-2 animate-pulse" />
              <span className="hidden sm:inline font-bold uppercase tracking-widest text-xs">Watch Party</span>
            </Link>
          </Button>
        )}
      </div>
    </SidebarProvider>
  )
}
