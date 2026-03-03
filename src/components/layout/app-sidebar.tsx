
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
  Award,
  Zap,
  ClipboardList,
  Users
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
  { title: "Academic Transcript", url: "/transcript", icon: ClipboardList },
  { title: "Live Events", url: "/live", icon: Video },
  { title: "My Certificates", url: "/certificates", icon: Award },
]

const adminNav = [
  { title: "Admin Console", url: "/admin", icon: ShieldCheck },
  { title: "Audience Manager", url: "/admin/audiences", icon: Users },
  { title: "Course Editor", url: "/admin/courses", icon: Settings },
  { title: "Live Management", url: "/admin/events", icon: Calendar },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon" className="border-r border-border/50 bg-sidebar">
      <SidebarHeader className="h-16 flex items-center px-4 overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-headline font-bold text-2xl shrink-0 shadow-lg shadow-primary/20">
            T
          </div>
          <span className="font-headline font-bold text-lg tracking-tight text-foreground group-data-[collapsible=icon]:hidden whitespace-nowrap">
            TechCharity <span className="text-primary font-bold">Learn</span>
          </span>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="font-headline text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground/60 px-4 py-4 group-data-[collapsible=icon]:hidden">
            Learning Hub
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {studentNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.url} 
                    tooltip={item.title}
                    className={cn(
                      "rounded-xl h-11 px-4 transition-all duration-200",
                      pathname === item.url 
                        ? "bg-primary/10 text-primary hover:bg-primary/15" 
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    )}
                  >
                    <Link href={item.url} className="flex items-center gap-3">
                      <item.icon className={cn("h-5 w-5 shrink-0 transition-colors", pathname === item.url ? "text-primary" : "text-muted-foreground")} />
                      <span className="font-bold group-data-[collapsible=icon]:hidden">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="font-headline text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground/60 px-4 py-4 group-data-[collapsible=icon]:hidden">
            Admin Suite
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {adminNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname.startsWith(item.url)} 
                    tooltip={item.title}
                    className={cn(
                      "rounded-xl h-11 px-4 transition-all duration-200",
                      pathname.startsWith(item.url) 
                        ? "bg-primary/10 text-primary hover:bg-primary/15" 
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    )}
                  >
                    <Link href={item.url} className="flex items-center gap-3">
                      <item.icon className={cn("h-5 w-5 shrink-0 transition-colors", pathname.startsWith(item.url) ? "text-primary" : "text-muted-foreground")} />
                      <span className="font-bold group-data-[collapsible=icon]:hidden">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 group-data-[collapsible=icon]:hidden">
        <div className="bg-primary/[0.03] rounded-2xl p-5 border border-primary/5 relative overflow-hidden">
          <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
            <Zap className="h-3 w-3" /> Learning Goal
          </p>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold text-foreground">12 / 20 hrs</span>
            <span className="text-[10px] font-bold text-muted-foreground">60%</span>
          </div>
          <div className="h-2 w-full bg-primary/10 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: '60%' }} />
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
