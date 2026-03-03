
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
  Activity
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
          <h1 className="text-3xl font-headline font-bold text-foreground">Event Command Center</h1>
          <p className="text-muted-foreground mt-2 font-medium">Global monitoring and scheduling for real-time educational broadcasts.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-2xl h-12 border-slate-200 shadow-sm bg-white hover:bg-slate-50 transition-all font-bold">
            <CalendarIcon className="h-4 w-4 mr-2" /> View Full Year
          </Button>
          <Button className="rounded-2xl gap-2 h-12 px-8 font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform">
            <Plus className="h-5 w-5" /> Schedule Session
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Realistic Schedule Management */}
        <div className="lg:col-span-8 space-y-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <TabsList className="bg-white border p-1 rounded-2xl h-14 w-full sm:w-auto shadow-sm">
                <TabsTrigger value="schedule" className="rounded-xl px-10 font-bold text-sm h-12 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Active Schedule</TabsTrigger>
                <TabsTrigger value="monitor" className="rounded-xl px-10 font-bold text-sm h-12 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Health Monitor</TabsTrigger>
                <TabsTrigger value="past" className="rounded-xl px-10 font-bold text-sm h-12 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">Archives</TabsTrigger>
              </TabsList>
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Find specific sessions..." className="pl-11 h-14 rounded-2xl bg-white border-slate-100 shadow-sm focus-visible:ring-primary" />
              </div>
            </div>

            <TabsContent value="schedule" className="mt-0 space-y-6">
              {events.map((event) => (
                <Card key={event.id} className="border-none shadow-sm rounded-3xl bg-white overflow-hidden group hover:shadow-md transition-all border border-slate-50">
                  <div className="flex flex-col md:flex-row">
                    <div className={cn(
                      "w-full md:w-36 flex flex-col items-center justify-center p-8 shrink-0 transition-colors",
                      event.status === "Live" ? "bg-destructive text-white" : "bg-slate-50 text-slate-400 group-hover:bg-slate-100"
                    )}>
                      {event.status === "Live" ? (
                        <Radio className="h-10 w-10 mb-2 animate-pulse" />
                      ) : (
                        <CalendarIcon className="h-10 w-10 mb-2" />
                      )}
                      <span className="text-2xl font-headline font-bold leading-none">{format(event.date, 'dd')}</span>
                      <span className="text-[10px] uppercase font-bold tracking-[0.2em] mt-1">{format(event.date, 'MMMM')}</span>
                    </div>
                    
                    <CardContent className="flex-1 p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start md:items-center">
                      <div className="flex-1 space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <Badge variant="secondary" className="bg-primary/5 text-primary border-none text-[10px] font-bold uppercase tracking-wider h-7 px-4">
                            {event.type}
                          </Badge>
                          {event.status === "Live" && (
                            <Badge className="bg-destructive/10 text-destructive border-none text-[10px] font-bold uppercase tracking-wider h-7 px-4 animate-pulse">
                              Broadcasting
                            </Badge>
                          )}
                          <h3 className="text-2xl font-headline font-bold text-foreground group-hover:text-primary transition-colors leading-tight">{event.title}</h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-8 text-sm text-muted-foreground font-medium">
                          <span className="flex items-center gap-2.5"><Clock className="h-4 w-4 text-primary" /> {event.startTime} ({event.duration})</span>
                          <span className="flex items-center gap-2.5"><Users className="h-4 w-4 text-primary" /> {event.attendees} Registered</span>
                          <span className="flex items-center gap-2.5"><LinkIcon className="h-4 w-4 text-primary" /> {event.module}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 w-full md:w-auto">
                        {event.status === "Live" ? (
                          <Button className="rounded-2xl bg-destructive hover:bg-destructive/90 text-white font-bold h-14 px-10 flex-1 md:flex-none gap-3 shadow-lg shadow-destructive/20">
                            <Monitor className="h-5 w-5" /> Monitor
                          </Button>
                        ) : (
                          <Button variant="outline" className="rounded-2xl font-bold h-14 px-10 flex-1 md:flex-none border-slate-200 hover:bg-slate-50 transition-all">
                            Manage
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-14 w-14 rounded-2xl bg-slate-50/50 hover:bg-slate-100"><MoreVertical className="h-6 w-6" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-2xl p-3 min-w-[200px] shadow-2xl border-none">
                            <DropdownMenuItem className="rounded-xl gap-3 h-12 font-bold"><PlayCircle className="h-5 w-5 text-primary" /> Instant Launch</DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl gap-3 h-12 font-bold"><Settings2 className="h-5 w-5 text-slate-400" /> Configuration</DropdownMenuItem>
                            <DropdownMenuItem className="rounded-xl gap-3 h-12 font-bold text-destructive focus:bg-destructive/10"><Trash2 className="h-5 w-5" /> Cancel Session</DropdownMenuItem>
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
          <Card className="border-none shadow-xl rounded-[40px] bg-white overflow-hidden border border-slate-50">
            <CardHeader className="bg-slate-50/50 pb-8 border-b border-slate-100 p-8">
              <CardTitle className="font-headline font-bold text-xl flex items-center justify-between">
                Resource Schedule
                <Badge variant="outline" className="rounded-full border-primary/30 bg-primary/10 text-primary text-[11px] font-bold px-3">
                  {format(new Date(), 'MMMM yyyy')}
                </Badge>
              </CardTitle>
              <CardDescription className="text-sm font-medium text-muted-foreground mt-2">Manage facility and studio availability.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-10">
              <div className="flex justify-center">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-3xl border border-slate-100 p-4 shadow-sm"
                />
              </div>
              
              <div className="mt-10 pt-8 border-t border-slate-100 space-y-6">
                 <div className="flex items-center justify-between">
                    <h5 className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Network Integrity</h5>
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                      </span>
                      <span className="text-[11px] font-bold text-primary uppercase">Stable</span>
                    </div>
                 </div>
                 
                 <div className="space-y-3">
                    <div className="bg-slate-50 rounded-2xl p-5 flex items-center gap-5 border border-slate-100/50">
                      <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        <Activity className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">RTMP Uplink Active</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-1">AWS us-east-1 Cluster</p>
                      </div>
                    </div>
                    
                    <div className="bg-slate-50 rounded-2xl p-5 flex items-center gap-5 border border-slate-100/50">
                      <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                        <Monitor className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">Studio B Reserve</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-1">4:00 PM - 5:30 PM</p>
                      </div>
                    </div>
                 </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-2xl rounded-[40px] bg-slate-900 text-white overflow-hidden relative group">
            <CardContent className="p-10 space-y-8 relative z-10">
              <div className="flex items-center gap-5">
                <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center group-hover:bg-primary group-hover:rotate-12 transition-all duration-500">
                  <Video className="h-7 w-7" />
                </div>
                <div>
                  <h4 className="font-headline font-bold text-2xl leading-tight">Quick Stream</h4>
                  <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-bold mt-1">Direct Broadcast</p>
                </div>
              </div>
              <p className="text-sm text-white/60 leading-relaxed font-medium">Instantly initialize a private sandbox room for team briefings or emergency community updates.</p>
              <Button variant="secondary" className="w-full h-14 rounded-2xl font-bold group-hover:bg-white transition-all text-base shadow-xl">
                Launch Instant Room <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
            <div className="absolute top-0 right-0 w-48 h-48 bg-primary/30 rounded-full blur-[80px] -mr-24 -mt-24 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[60px] -ml-16 -mb-16 pointer-events-none" />
          </Card>
        </div>
      </div>
    </div>
  )
}
