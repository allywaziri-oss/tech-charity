
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  Settings,
  ShieldCheck,
  Video,
  FileText,
  Terminal,
  Trophy,
  Users,
  ChevronRight
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

const studentNav = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Course Catalog", url: "/catalog", icon: BookOpen },
  { title: "Live Events", url: "/live", icon: Video },
]

const adminNav = [
  { title: "Admin Console", url: "/admin", icon: ShieldCheck },
  { title: "Course Editor", url: "/admin/courses", icon: Settings },
  { title: "Live Management", url: "/admin/events", icon: Calendar },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar className="border-r border-border/50">
      <SidebarHeader className="h-16 flex items-center px-6">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-headline font-bold text-xl">
            T
          </div>
          <span className="font-headline font-bold text-lg tracking-tight text-foreground">
            TechCharity <span className="text-primary">Learn</span>
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="font-headline text-xs uppercase tracking-widest px-4 py-2">Learning</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {studentNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={pathname === item.url}>
                    <Link href={item.url} className="flex items-center gap-3 px-4 py-2.5 transition-colors">
                      <item.icon className={cn("h-5 w-5", pathname === item.url ? "text-primary" : "text-muted-foreground")} />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="font-headline text-xs uppercase tracking-widest px-4 py-2">Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {adminNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={pathname.startsWith(item.url)}>
                    <Link href={item.url} className="flex items-center gap-3 px-4 py-2.5 transition-colors">
                      <item.icon className={cn("h-5 w-5", pathname.startsWith(item.url) ? "text-primary" : "text-muted-foreground")} />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <div className="bg-primary/5 rounded-xl p-4 border border-primary/10">
          <p className="text-xs font-headline font-semibold text-primary uppercase tracking-wider mb-1">Weekly Goal</p>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">12 / 20 hours</span>
            <span className="text-xs text-muted-foreground">60%</span>
          </div>
          <div className="h-1.5 w-full bg-primary/10 rounded-full overflow-hidden">
            <div className="h-full bg-primary" style={{ width: '60%' }} />
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
