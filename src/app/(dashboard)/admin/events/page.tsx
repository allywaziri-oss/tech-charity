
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
  Link as LinkIcon
} from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { format } from "date-fns"

const events = [
  {
    id: "1",
    title: "UI Design for Charities Workshop",
    type: "Workshop",
    date: new Date(),
    duration: "90 min",
    attendees: 42,
    status: "Active",
    module: "Charity Tech Basics"
  },
  {
    id: "2",
    title: "Global Codeathon Competition",
    type: "Competition",
    date: new Date(Date.now() + 86400000),
    duration: "4 hours",
    attendees: 156,
    status: "Upcoming",
    module: "Fullstack Projects"
  }
]

export default function AdminEvents() {
  const [date, setDate] = React.useState<Date | undefined>(new Date())

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-headline font-bold text-foreground">Live Management</h1>
          <p className="text-muted-foreground mt-1">Schedule and monitor live training sessions.</p>
        </div>
        <Button className="rounded-xl gap-2 h-11 px-6 font-bold">
          <Plus className="h-5 w-5" /> Schedule Live Event
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
            <CardHeader className="border-b border-background px-6 py-4 flex flex-row items-center justify-between">
              <CardTitle className="font-headline text-lg">Ongoing & Upcoming</CardTitle>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search events..." className="pl-9 h-9 rounded-lg bg-background border-none" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-background">
                {events.map((event) => (
                  <div key={event.id} className="p-6 flex flex-col md:flex-row gap-6 hover:bg-background/30 transition-colors group">
                    <div className="h-16 w-16 rounded-xl bg-primary/10 flex flex-col items-center justify-center shrink-0">
                      <span className="text-primary font-headline font-bold text-lg">{format(event.date, 'dd')}</span>
                      <span className="text-[10px] uppercase font-bold text-primary/60">{format(event.date, 'MMM')}</span>
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary" className="bg-primary/5 text-primary border-none text-[10px] font-bold uppercase">{event.type}</Badge>
                        <h3 className="text-lg font-headline font-bold">{event.title}</h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                        <span className="flex items-center gap-2"><Clock className="h-4 w-4" /> {event.duration}</span>
                        <span className="flex items-center gap-2"><Users className="h-4 w-4" /> {event.attendees} Registered</span>
                        <span className="flex items-center gap-2"><LinkIcon className="h-4 w-4" /> {event.module}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button variant="outline" className="rounded-xl">Manage</Button>
                      <Button className="rounded-xl bg-primary/10 text-primary hover:bg-primary/20 border-none shadow-none font-bold">Monitor</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-sm rounded-xl bg-white p-2">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-xl border-none"
            />
          </Card>

          <Card className="border-none shadow-sm rounded-xl bg-primary text-primary-foreground">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Video className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-headline font-bold">Quick Launch</h4>
                  <p className="text-xs text-primary-foreground/70">Start an ad-hoc session</p>
                </div>
              </div>
              <p className="text-sm mb-4">Need to host an emergency Q&A or a quick demo? Create an instant room now.</p>
              <Button variant="secondary" className="w-full rounded-xl font-bold">Create Instant Room</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
