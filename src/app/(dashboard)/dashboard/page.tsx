"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { 
  Play, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Calendar as CalendarIcon,
  BookOpen,
  Zap,
  Trophy,
  Star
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
  },
  {
    id: "3",
    title: "AI Ethics in Modern Computing",
    instructor: "Elena Vance",
    progress: 10,
    nextLesson: "Ethics of LLMs",
    image: "https://picsum.photos/seed/ai/600/400",
    completedModules: 1,
    totalModules: 5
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
    <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl lg:text-3xl font-headline font-bold text-foreground">Hi, John!</h1>
            <p className="text-muted-foreground font-body text-sm lg:text-base italic">"Code is like humor. When you have to explain it, it’s bad."</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="px-3 lg:px-4 py-1.5 rounded-full border-primary/20 bg-primary/5 text-primary font-headline flex gap-2 items-center text-xs lg:text-sm">
              <Zap className="h-3.5 w-3.5 lg:h-4 lg:w-4" /> 24 Day Streak
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 border-none shadow-sm rounded-2xl overflow-hidden bg-white">
            <CardHeader className="pb-2 border-b border-background flex flex-row items-center justify-between px-4 lg:px-6">
              <CardTitle className="font-headline text-lg lg:text-xl">Resume Learning</CardTitle>
              <Button variant="link" asChild className="text-xs lg:text-sm">
                <Link href="/catalog" className="text-primary font-semibold">Catalog <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col sm:block">
                {/* Horizontal Scroll on Mobile, Vertical on Desktop */}
                <div className="flex sm:block overflow-x-auto scrollbar-hide snap-x snap-mandatory sm:snap-none pb-4 sm:pb-0">
                  {enrolledCourses.map((course) => (
                    <div 
                      key={course.id} 
                      className="min-w-[85vw] sm:min-w-0 snap-center p-4 lg:p-6 flex flex-col sm:flex-row gap-4 lg:gap-6 hover:bg-background/50 transition-colors border-b last:border-none border-background"
                    >
                      <div className="relative h-40 sm:h-24 w-full sm:w-40 rounded-xl overflow-hidden shrink-0">
                        <Image src={course.image} alt={course.title} fill className="object-cover" />
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-base lg:text-lg font-headline font-bold">{course.title}</h3>
                            <p className="text-xs text-muted-foreground">by {course.instructor}</p>
                          </div>
                          <Badge className="bg-primary/10 text-primary border-none text-[10px] lg:text-xs">
                            {course.completedModules}/{course.totalModules} Done
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center text-[10px] lg:text-xs text-muted-foreground mb-1">
                            <span>Course Progress</span>
                            <span className="font-bold text-foreground">{course.progress}%</span>
                          </div>
                          <Progress value={course.progress} className="h-1.5" />
                          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mt-4">
                            <span className="text-[10px] lg:text-xs text-muted-foreground flex items-center gap-1.5 bg-background px-2 py-1 rounded-lg">
                              <BookOpen className="h-3 w-3 text-primary" /> Next: <span className="font-bold text-foreground truncate max-w-[120px]">{course.nextLesson}</span>
                            </span>
                            <Button size="sm" className="rounded-xl gap-2 px-5 h-8 text-xs font-bold" asChild>
                              <Link href={`/courses/${course.id}/lessons/1`}>
                                <Play className="h-3 w-3 fill-current" /> Continue
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-none shadow-sm rounded-2xl bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="font-headline text-lg">Live Schedule</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex sm:block overflow-x-auto scrollbar-hide gap-4 pb-2 sm:pb-0">
                  {upcomingSessions.map((session) => (
                    <div key={session.id} className="min-w-[70vw] sm:min-w-0 group p-3 rounded-xl border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-headline font-bold text-xs lg:text-sm leading-tight group-hover:text-primary transition-colors">{session.title}</h4>
                        <Badge variant={session.status === "Live in 2h" ? "default" : "outline"} className="text-[9px] uppercase px-1.5">
                          {session.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1"><CalendarIcon className="h-3 w-3" /> {session.time}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {session.duration}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="outline" size="sm" className="w-full rounded-xl h-9 text-xs font-bold" asChild>
                  <Link href="/live">View All Events</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm rounded-2xl bg-primary text-primary-foreground overflow-hidden relative group">
              <CardContent className="p-6 relative z-10">
                <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center mb-4 group-hover:rotate-12 transition-transform">
                  <Trophy className="h-6 w-6" />
                </div>
                <h3 className="font-headline text-lg lg:text-xl font-bold mb-2">Impact Challenge</h3>
                <p className="text-primary-foreground/80 text-xs lg:text-sm mb-4">Win an exclusive NFT certificate by solving this week's social good prompt.</p>
                <Button variant="secondary" size="sm" className="w-full rounded-xl font-bold h-9">Participate Now</Button>
              </CardContent>
              <div className="absolute top-[-20%] right-[-10%] h-40 w-40 bg-white/5 rounded-full blur-3xl" />
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
