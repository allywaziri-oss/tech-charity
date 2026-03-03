
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Video, 
  Users, 
  Clock, 
  Search,
  MoreVertical,
  Link as LinkIcon,
  Monitor,
  Settings2,
  Trash2,
  CheckCircle2,
  PlayCircle,
  Radio,
  ArrowRight,
  Activity,
  ChevronLeft,
  ChevronRight,
  Zap,
  Globe,
  Bell
} from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

const events = [
  {
    id: "1",
    title: "UI Design for Charities Workshop",
    type: "Workshop",
    date: new Date(),
    startTime: "4:00 PM",
    duration: "90 min",
    attendees: 42,
    status: "Live",
    module: "Charity Tech Basics",
    instructor: "Sarah Jenkins"
  },
  {
    id: "2",
    title: "Global Codeathon Competition",
    type: "Competition",
    date: new Date(Date.now() + 86400000),
    startTime: "10:00 AM",
    duration: "4 hours",
    attendees: 156,
    status: "Upcoming",
    module: "Fullstack Projects",
    instructor: "David Miller"
  },
  {
    id: "3",
    title: "Next.js 15 Q&A Session",
    type: "Q&A",
    date: new Date(Date.now() + 172800000),
    startTime: "2:00 PM",
    duration: "60 min",
    attendees: 89,
    status: "Scheduled",
    module: "Web Dev Advanced",
    instructor: "Chris Evans"
  }
]

export default function AdminEvents() {
  const [date, setDate] = React.useState<Date | undefined>(new Date())
  const [activeTab, setActiveTab] = React.useState("schedule")

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl lg:text-4xl font-headline font-bold text-foreground tracking-tight">Broadcast Command Center</h1>
          <p className="text-muted-foreground text-base font-medium">Real-time global monitoring and resource scheduling.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl h-12 border-slate-200 shadow-sm bg-white hover:bg-slate-50 font-bold">
            <CalendarIcon className="h-4 w-4 mr-2" /> Global Calendar
          </Button>
          <Button className="rounded-xl gap-2 h-12 px-8 font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform">
            <Plus className="h-5 w-5" /> Schedule Stream
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left Column: Schedule Management */}
        <div className="lg:col-span-8 space-y-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <TabsList className="bg-white/50 border p-1 rounded-2xl h-14 w-full sm:w-auto shadow-sm backdrop-blur-sm">
                <TabsTrigger value="schedule" className="rounded-xl px-8 font-bold text-sm h-12">Active Streams</TabsTrigger>
                <TabsTrigger value="monitor" className="rounded-xl px-8 font-bold text-sm h-12">Network Health</TabsTrigger>
                <TabsTrigger value="archives" className="rounded-xl px-8 font-bold text-sm h-12">Archives</TabsTrigger>
              </TabsList>
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search sessions..." className="pl-11 h-14 rounded-2xl bg-white border-none shadow-sm" />
              </div>
            </div>

            <TabsContent value="schedule" className="mt-0 space-y-6">
              {events.map((event) => (
                <Card key={event.id} className="border-none shadow-sm rounded-[32px] bg-white overflow-hidden group hover:shadow-md transition-all border border-slate-50">
                  <div className="flex flex-col sm:flex-row">
                    <div className={cn(
                      "w-full sm:w-36 flex flex-col items-center justify-center p-8 shrink-0 transition-colors",
                      event.status === "Live" ? "bg-destructive text-white" : "bg-slate-50 text-slate-400 group-hover:bg-slate-100"
                    )}>
                      {event.status === "Live" ? (
                        <Radio className="h-10 w-10 mb-2 animate-pulse" />
                      ) : (
                        <CalendarIcon className="h-10 w-10 mb-2" />
                      )}
                      <span className="text-3xl font-headline font-bold leading-none">{format(event.date, 'dd')}</span>
                      <span className="text-[10px] uppercase font-bold tracking-[0.2em] mt-1.5">{format(event.date, 'MMM')}</span>
                    </div>
                    
                    <CardContent className="flex-1 p-6 sm:p-8 flex flex-col xl:flex-row gap-6 items-start xl:items-center">
                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary" className="bg-primary/5 text-primary border-none text-[9px] font-bold uppercase tracking-wider h-6 px-3">
                            {event.type}
                          </Badge>
                          {event.status === "Live" && (
                            <Badge className="bg-destructive/10 text-destructive border-none text-[9px] font-bold uppercase tracking-wider h-6 px-3">
                              Active
                            </Badge>
                          )}
                        </div>
                        <h3 className="text-xl sm:text-2xl font-headline font-bold text-foreground leading-tight group-hover:text-primary transition-colors">{event.title}</h3>
                        <div className="flex flex-wrap items-center gap-6 text-xs text-muted-foreground font-medium">
                          <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> {event.startTime}</span>
                          <span className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> {event.attendees} Reg.</span>
                          <span className="flex items-center gap-2"><LinkIcon className="h-4 w-4 text-primary" /> {event.module}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 w-full sm:w-auto pt-2 xl:pt-0">
                        {event.status === "Live" ? (
                          <Button className="rounded-2xl bg-destructive hover:bg-destructive/90 text-white font-bold h-12 px-8 flex-1 sm:flex-none gap-2 shadow-lg">
                            <Monitor className="h-4 w-4" /> Monitor
                          </Button>
                        ) : (
                          <Button variant="outline" className="rounded-2xl font-bold h-12 px-8 flex-1 sm:flex-none border-slate-200 hover:bg-slate-50">
                            Configure
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-slate-50 hover:bg-slate-100"><MoreVertical className="h-5 w-5" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-2xl p-2 min-w-[180px] shadow-2xl border-none">
                            <DropdownMenuItem className="rounded-xl gap-2 h-10 font-bold"><PlayCircle className="h-4 w-4 text-primary" /> Quick Launch</DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl gap-2 h-10 font-bold"><Settings2 className="h-4 w-4" /> Settings</DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl gap-2 h-10 font-bold text-destructive"><Trash2 className="h-4 w-4" /> Cancel</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column: command center monitoring */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="border-none shadow-xl rounded-[40px] bg-white overflow-hidden border border-slate-100">
            <CardHeader className="bg-slate-900 text-white p-8">
              <div className="flex items-center justify-between mb-2">
                <Badge className="bg-primary text-white border-none text-[9px] font-bold px-3">NETWORK STATUS</Badge>
                <Bell className="h-4 w-4 text-white/40" />
              </div>
              <CardTitle className="text-2xl font-headline font-bold">Health Monitor</CardTitle>
              <CardDescription className="text-white/40 font-medium">Global streaming integrity.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  <span>Resource Distribution</span>
                  <span className="text-primary">98% Efficient</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: '98%' }} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-center p-4 rounded-3xl border border-slate-100 bg-slate-50/50">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="p-0 border-none shadow-none"
                  />
                </div>
              </div>
              
              <div className="space-y-3">
                 <div className="bg-slate-50/50 rounded-2xl p-4 border flex items-center gap-4 group hover:bg-white hover:shadow-md transition-all cursor-pointer">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Zap className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">Latency Optimizer</p>
                      <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">Active: Singapore-1</p>
                    </div>
                 </div>
                 <div className="bg-slate-50/50 rounded-2xl p-4 border flex items-center gap-4 group hover:bg-white hover:shadow-md transition-all cursor-pointer">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Globe className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">RTMP Endpoints</p>
                      <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">Status: Broadcasting</p>
                    </div>
                 </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-2xl rounded-[40px] bg-primary text-white overflow-hidden group cursor-pointer relative">
            <CardContent className="p-10 space-y-6 relative z-10">
              <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center group-hover:rotate-12 transition-transform">
                <Plus className="h-8 w-8" />
              </div>
              <div>
                <h4 className="text-2xl font-headline font-bold">New Broadcast</h4>
                <p className="text-white/60 text-sm mt-2 font-medium">Instantly initialize a secure streaming room for ad-hoc briefing.</p>
              </div>
              <Button variant="secondary" className="w-full h-14 rounded-2xl font-bold gap-2 shadow-xl hover:bg-white transition-all">
                Launch Now <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16" />
          </Card>
        </div>
      </div>
    </div>
  )
}
