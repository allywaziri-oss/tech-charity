
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Video, 
  Trophy, 
  Users, 
  Clock, 
  Play, 
  History,
  TrendingUp,
  Radio
} from "lucide-react"
import Image from "next/image"

const liveSessions = [
  {
    id: "l1",
    title: "UI Design for Charities Workshop",
    instructor: "David Miller",
    viewers: 142,
    status: "Live Now",
    image: "https://picsum.photos/seed/live1/800/450"
  }
]

const upcomingSessions = [
  {
    id: "u1",
    title: "Career in Tech for Social Good",
    time: "Tomorrow, 2:00 PM",
    instructor: "Dr. Elena Vance"
  },
  {
    id: "u2",
    title: "Advanced Sandbox Strategies",
    time: "Oct 25, 4:00 PM",
    instructor: "Sarah Jenkins"
  }
]

const leaderboard = [
  { rank: 1, name: "Alice Chen", score: 2450, avatar: "https://picsum.photos/seed/user1/40/40" },
  { rank: 2, name: "Marco Ross", score: 2310, avatar: "https://picsum.photos/seed/user2/40/40" },
  { rank: 3, name: "John Smith", score: 2100, avatar: "https://picsum.photos/seed/user3/40/40" }
]

export default function StudentLivePage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-headline font-bold text-foreground">Live Now & Events</h1>
          <p className="text-muted-foreground mt-1">Connect in real-time with instructors and the community.</p>
        </div>
      </div>

      {liveSessions.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <Radio className="h-5 w-5 text-destructive animate-pulse" />
            <h2 className="text-xl font-headline font-bold">Happening Now</h2>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <Card className="xl:col-span-2 border-none shadow-lg rounded-2xl overflow-hidden group">
              <div className="relative aspect-video">
                <Image src={liveSessions[0].image} alt={liveSessions[0].title} fill className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 flex gap-2">
                  <Badge className="bg-destructive border-none text-white animate-pulse">LIVE</Badge>
                  <Badge className="bg-black/40 border-none text-white backdrop-blur-sm"><Users className="h-3 w-3 mr-1" /> {liveSessions[0].viewers}</Badge>
                </div>
                <div className="absolute bottom-6 left-6 right-6">
                  <h3 className="text-2xl font-headline font-bold text-white mb-2">{liveSessions[0].title}</h3>
                  <div className="flex items-center justify-between">
                    <p className="text-white/80">with {liveSessions[0].instructor}</p>
                    <Button className="rounded-xl bg-primary hover:bg-primary/90 text-white font-bold h-11 px-8 gap-2">
                      <Play className="h-4 w-4 fill-current" /> Join Now
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
            
            <Card className="border-none shadow-sm rounded-xl bg-white overflow-hidden">
              <CardHeader className="bg-primary/5 pb-4">
                <CardTitle className="font-headline text-lg flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-primary" /> Active Competition
                </CardTitle>
                <CardDescription>Code for Good Challenge #12</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 border-b border-background flex justify-between items-center bg-accent/20">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Current Leaderboard</span>
                  <Badge variant="outline" className="text-[10px] text-primary border-primary/20">Live Syncing</Badge>
                </div>
                <div className="divide-y divide-background">
                  {leaderboard.map((user) => (
                    <div key={user.rank} className="p-4 flex items-center gap-4 hover:bg-background/30 transition-colors">
                      <span className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        user.rank === 1 ? 'bg-yellow-100 text-yellow-700' :
                        user.rank === 2 ? 'bg-slate-100 text-slate-600' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {user.rank}
                      </span>
                      <div className="h-8 w-8 rounded-full overflow-hidden border border-border">
                        <Image src={user.avatar} alt={user.name} width={32} height={32} />
                      </div>
                      <span className="flex-1 font-headline font-bold text-sm">{user.name}</span>
                      <span className="text-sm font-bold text-primary">{user.score} pts</span>
                    </div>
                  ))}
                </div>
                <div className="p-4">
                  <Button variant="outline" className="w-full rounded-xl font-bold">View Full Ranking</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="space-y-4">
          <h2 className="text-xl font-headline font-bold flex items-center gap-2">
            <Clock className="h-5 w-5 text-muted-foreground" /> Scheduled Sessions
          </h2>
          <div className="space-y-4">
            {upcomingSessions.map((session) => (
              <Card key={session.id} className="border-none shadow-sm rounded-xl bg-white p-6 hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="secondary" className="bg-primary/5 text-primary border-none">Upcoming</Badge>
                  <span className="text-sm font-medium text-muted-foreground">{session.time}</span>
                </div>
                <h4 className="text-lg font-headline font-bold mb-1">{session.title}</h4>
                <p className="text-sm text-muted-foreground mb-4">Instructor: {session.instructor}</p>
                <Button variant="outline" className="w-full rounded-xl font-bold">Set Reminder</Button>
              </Card>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-headline font-bold flex items-center gap-2">
            <History className="h-5 w-5 text-muted-foreground" /> Recorded Highlights
          </h2>
          <div className="space-y-4">
            <Card className="border-none shadow-sm rounded-xl bg-white p-6 flex gap-4 hover:shadow-md transition-all group cursor-pointer">
              <div className="h-20 w-32 rounded-lg bg-background flex items-center justify-center shrink-0 overflow-hidden relative">
                <Image src="https://picsum.photos/seed/hist1/200/150" alt="Rec" fill className="object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                <Play className="h-6 w-6 text-foreground/50 group-hover:text-primary transition-colors relative z-10" />
              </div>
              <div className="flex-1">
                <h4 className="font-headline font-bold leading-snug group-hover:text-primary transition-colors mb-1">Impact Summit 2024 Keynote</h4>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> 1.2k Views</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> 45:12</span>
                </div>
              </div>
            </Card>
            <Card className="border-none shadow-sm rounded-xl bg-white p-6 flex gap-4 hover:shadow-md transition-all group cursor-pointer">
              <div className="h-20 w-32 rounded-lg bg-background flex items-center justify-center shrink-0 overflow-hidden relative">
                <Image src="https://picsum.photos/seed/hist2/200/150" alt="Rec" fill className="object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                <Play className="h-6 w-6 text-foreground/50 group-hover:text-primary transition-colors relative z-10" />
              </div>
              <div className="flex-1">
                <h4 className="font-headline font-bold leading-snug group-hover:text-primary transition-colors mb-1">Building Accessible Forms</h4>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> 840 Views</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> 28:05</span>
                </div>
              </div>
            </Card>
          </div>
        </section>
      </div>
    </div>
  )
}
