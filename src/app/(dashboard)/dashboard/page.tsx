
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { 
  Play, 
  Clock, 
  ArrowRight, 
  Calendar as CalendarIcon,
  BookOpen,
  Zap,
  Trophy
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"

const enrolledCourses = [
  {
    id: "1",
    title: "Fullstack React & Next.js",
    instructor: "Sarah Jenkins",
    progress: 65,
    nextLesson: "Server Components Deep Dive",
    image: "https://picsum.photos/seed/webdev/600/400",
    completedModules: 5,
    totalModules: 8
  },
  {
    id: "2",
    title: "Advanced Data Structures",
    instructor: "Michael Chen",
    progress: 30,
    nextLesson: "Graph Traversal Algorithms",
    image: "https://picsum.photos/seed/data/600/400",
    completedModules: 3,
    totalModules: 10
  }
]

const upcomingSessions = [
  {
    id: "e1",
    title: "UI Design Workshop",
    time: "Today, 4:00 PM",
    duration: "60 min",
    status: "Live in 2h"
  }
]

export default function StudentDashboard() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl lg:text-4xl font-headline font-bold text-foreground">Hi, John!</h1>
            <p className="text-muted-foreground font-body text-sm mt-1">Keep building momentum. Your next certification is within reach.</p>
          </div>
          <Badge variant="outline" className="w-fit px-4 py-2 rounded-2xl border-primary/20 bg-primary/5 text-primary font-bold flex gap-2 items-center">
            <Zap className="h-4 w-4" /> 24 Day Streak
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-headline font-bold flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" /> Resume Learning
              </h2>
              <Button variant="link" asChild className="text-primary font-bold p-0">
                <Link href="/catalog" className="flex items-center gap-2">Catalog <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>

            {/* Horizontal Scroll on Mobile */}
            <div className="flex sm:flex-col gap-6 overflow-x-auto sm:overflow-x-visible pb-4 sm:pb-0 scrollbar-hide snap-x snap-mandatory">
              {enrolledCourses.map((course) => (
                <Card 
                  key={course.id} 
                  className="min-w-[85vw] sm:min-w-0 snap-center border-none shadow-sm rounded-3xl overflow-hidden bg-white hover:shadow-md transition-all group"
                >
                  <div className="p-4 lg:p-6 flex flex-col sm:flex-row gap-6">
                    <div className="relative h-40 sm:h-28 w-full sm:w-48 rounded-2xl overflow-hidden shrink-0">
                      <Image src={course.image} alt={course.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-lg font-headline font-bold group-hover:text-primary transition-colors">{course.title}</h3>
                          <p className="text-xs text-muted-foreground">with {course.instructor}</p>
                        </div>
                        <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold">
                          {course.completedModules}/{course.totalModules} Units
                        </Badge>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                          <span>Mastery: {course.progress}%</span>
                        </div>
                        <Progress value={course.progress} className="h-1.5" />
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pt-2">
                          <span className="text-[10px] text-muted-foreground font-bold flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                            <Play className="h-3 w-3 text-primary" /> Next: <span className="text-slate-900 truncate max-w-[150px]">{course.nextLesson}</span>
                          </span>
                          <Button size="sm" className="rounded-xl gap-2 px-6 h-10 font-bold shadow-lg shadow-primary/10" asChild>
                            <Link href={`/courses/${course.id}/lessons/1`}>
                              Continue
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <Card className="border-none shadow-sm rounded-[2rem] bg-white">
              <CardHeader className="pb-4">
                <CardTitle className="font-headline text-lg flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-primary" /> Live Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex sm:flex-col overflow-x-auto scrollbar-hide gap-4 pb-4 sm:pb-0 snap-x snap-mandatory">
                  {upcomingSessions.map((session) => (
                    <div key={session.id} className="min-w-[75vw] sm:min-w-0 snap-center p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:border-primary/30 transition-all">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-headline font-bold text-sm leading-tight text-slate-800">{session.title}</h4>
                        <Badge className="text-[9px] uppercase font-bold tracking-widest px-2 py-0.5">
                          {session.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1.5"><CalendarIcon className="h-3.5 w-3.5" /> {session.time}</span>
                        <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {session.duration}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full rounded-2xl h-12 font-bold text-xs" asChild>
                  <Link href="/live">Browse Watch Parties</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl rounded-[2rem] bg-slate-900 text-white overflow-hidden relative group">
              <CardContent className="p-8 relative z-10">
                <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform shadow-lg shadow-primary/20">
                  <Trophy className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-headline text-2xl font-bold mb-3">Impact Challenge</h3>
                <p className="text-white/60 text-sm mb-6 leading-relaxed">Solve this week's social good prompt to earn exclusive verified badges.</p>
                <Button variant="secondary" className="w-full rounded-2xl font-bold h-12 shadow-inner">Participate Now</Button>
              </CardContent>
              <div className="absolute top-[-20%] right-[-10%] h-48 w-48 bg-primary/10 rounded-full blur-3xl" />
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
