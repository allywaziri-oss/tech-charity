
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
  MapPin, 
  Search,
  MoreVertical,
  Link as LinkIcon,
  Filter,
  ArrowRight,
  Monitor,
  Settings2,
  Trash2,
  CheckCircle2,
  PlayCircle,
  Radio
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
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-headline font-bold text-foreground">Live Event Management</h1>
          <p className="text-muted-foreground mt-2">Oversee and monitor all real-time training broadcasts.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-2xl h-11 border-none shadow-sm bg-white">
            <CalendarIcon className="h-4 w-4 mr-2" /> Global Calendar
          </Button>
          <Button className="rounded-2xl gap-2 h-11 px-8 font-bold shadow-lg shadow-primary/20">
            <Plus className="h-5 w-5" /> Schedule New Session
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Realistic Schedule Management */}
        <div className="lg:col-span-8 space-y-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <TabsList className="bg-white border p-1 rounded-2xl h-12 w-full sm:w-auto">
                <TabsTrigger value="schedule" className="rounded-xl px-8 font-bold text-sm">Active Schedule</TabsTrigger>
                <TabsTrigger value="monitor" className="rounded-xl px-8 font-bold text-sm">Monitoring</TabsTrigger>
                <TabsTrigger value="past" className="rounded-xl px-8 font-bold text-sm">Archive</TabsTrigger>
              </TabsList>
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search sessions..." className="pl-9 h-11 rounded-2xl bg-white border-none shadow-sm" />
              </div>
            </div>

            <TabsContent value="schedule" className="mt-0 space-y-6">
              {events.map((event) => (
                <Card key={event.id} className="border-none shadow-sm rounded-3xl bg-white overflow-hidden group hover:shadow-md transition-all">
                  <div className="flex flex-col md:flex-row">
                    <div className={cn(
                      "w-full md:w-32 flex flex-col items-center justify-center p-6 shrink-0",
                      event.status === "Live" ? "bg-destructive text-white" : "bg-slate-50 text-slate-400"
                    )}>
                      {event.status === "Live" ? (
                        <Radio className="h-8 w-8 mb-2 animate-pulse" />
                      ) : (
                        <CalendarIcon className="h-8 w-8 mb-2" />
                      )}
                      <span className="text-xl font-headline font-bold">{format(event.date, 'dd')}</span>
                      <span className="text-[10px] uppercase font-bold tracking-widest">{format(event.date, 'MMM')}</span>
                    </div>
                    
                    <CardContent className="flex-1 p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start md:items-center">
                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <Badge variant="secondary" className="bg-primary/5 text-primary border-none text-[10px] font-bold uppercase tracking-wider h-6 px-3">
                            {event.type}
                          </Badge>
                          {event.status === "Live" && (
                            <Badge className="bg-destructive/10 text-destructive border-none text-[10px] font-bold uppercase tracking-wider h-6 px-3 animate-pulse">
                              Active Session
                            </Badge>
                          )}
                          <h3 className="text-xl font-headline font-bold text-foreground group-hover:text-primary transition-colors">{event.title}</h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                          <span className="flex items-center gap-2"><Clock className="h-4 w-4" /> {event.startTime} ({event.duration})</span>
                          <span className="flex items-center gap-2"><Users className="h-4 w-4" /> {event.attendees} Registered</span>
                          <span className="flex items-center gap-2"><LinkIcon className="h-4 w-4" /> {event.module}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 w-full md:w-auto">
                        {event.status === "Live" ? (
                          <Button className="rounded-2xl bg-destructive hover:bg-destructive/90 text-white font-bold h-12 px-8 flex-1 md:flex-none gap-2">
                            <Monitor className="h-4 w-4" /> Monitor Live
                          </Button>
                        ) : (
                          <Button variant="outline" className="rounded-2xl font-bold h-12 px-8 flex-1 md:flex-none border-slate-200">
                            Manage
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-slate-50"><MoreVertical className="h-5 w-5" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-2xl p-2 min-w-[180px]">
                            <DropdownMenuItem className="rounded-xl gap-2 h-10"><PlayCircle className="h-4 w-4" /> Instant Launch</DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl gap-2 h-10"><Settings2 className="h-4 w-4" /> Session Config</DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl gap-2 h-10 text-destructive focus:bg-destructive/10"><Trash2 className="h-4 w-4" /> Cancel Event</DropdownMenuItem>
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

        {/* Right Column: Realistic Admin Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden">
            <CardHeader className="bg-slate-50 pb-6 border-b">
              <CardTitle className="font-headline font-bold text-lg flex items-center justify-between">
                Resource Calendar
                <Badge variant="outline" className="rounded-full border-primary/20 bg-primary/5 text-primary text-[10px]">Today: {format(new Date(), 'MMM dd')}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-8">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-2xl border-none mx-auto"
              />
              <div className="mt-8 pt-8 border-t border-slate-50 space-y-4">
                 <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Broadcast Health</h5>
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                 </div>
                 <div className="bg-slate-50 rounded-2xl p-4 flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <Monitor className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Systems Operational</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Global RTMP Network</p>
                    </div>
                 </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-2xl rounded-3xl bg-slate-900 text-white overflow-hidden relative group">
            <CardContent className="p-8 space-y-6 relative z-10">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center group-hover:bg-primary group-hover:rotate-12 transition-all">
                  <Video className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-headline font-bold text-xl leading-tight">Quick Stream</h4>
                  <p className="text-xs text-white/50 uppercase tracking-widest font-bold mt-1">Instant Session</p>
                </div>
              </div>
              <p className="text-sm text-white/70 leading-relaxed">Launch an unscheduled, temporary room for urgent community updates or team Syncs.</p>
              <Button variant="secondary" className="w-full h-12 rounded-2xl font-bold group-hover:bg-white transition-colors">
                Initialize Instant Room <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/20 rounded-full blur-[60px] -mr-20 -mt-20 pointer-events-none" />
          </Card>
        </div>
      </div>
    </div>
  )
}
