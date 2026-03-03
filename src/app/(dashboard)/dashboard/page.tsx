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
    image: "https://picsum.photos/seed/webdev/600/400"
  },
  {
    id: "2",
    title: "Advanced Data Structures",
    instructor: "Michael Chen",
    progress: 30,
    nextLesson: "Graph Traversal Algorithms",
    image: "https://picsum.photos/seed/data/600/400"
  }
]

const upcomingSessions = [
  {
    id: "e1",
    title: "UI Design for Charities Workshop",
    time: "Today, 4:00 PM",
    duration: "60 min",
    status: "Live in 2h"
  },
  {
    id: "e2",
    title: "Weekly Code Challenge #12",
    time: "Tomorrow, 10:00 AM",
    duration: "120 min",
    status: "Upcoming"
  }
]

export default function StudentDashboard() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground">Welcome back, John!</h1>
            <p className="text-muted-foreground font-body italic">"The only way to learn a new programming language is by writing programs in it."</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="px-4 py-1.5 rounded-full border-primary/20 bg-primary/5 text-primary font-headline flex gap-2 items-center">
              <Zap className="h-4 w-4" /> 24 Day Streak
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2 border-none shadow-sm rounded-xl overflow-hidden bg-white">
            <CardHeader className="pb-2 border-b border-background">
              <div className="flex justify-between items-center">
                <CardTitle className="font-headline">Continue Learning</CardTitle>
                <Button variant="link" asChild>
                  <Link href="/catalog" className="text-primary font-semibold">View All Courses <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {enrolledCourses.map((course) => (
                <div key={course.id} className="p-6 flex flex-col sm:flex-row gap-6 hover:bg-background/50 transition-colors border-b last:border-none border-background">
                  <div className="relative h-24 w-full sm:w-40 rounded-lg overflow-hidden shrink-0">
                    <Image src={course.image} alt={course.title} fill className="object-cover" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-headline font-bold">{course.title}</h3>
                        <p className="text-sm text-muted-foreground">with {course.instructor}</p>
                      </div>
                      <Badge className="bg-primary/10 text-primary border-none">{course.progress}%</Badge>
                    </div>
                    <div className="space-y-2">
                      <Progress value={course.progress} className="h-1.5" />
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground flex items-center gap-1">
                          <BookOpen className="h-3 w-3" /> Next: <span className="font-medium text-foreground">{course.nextLesson}</span>
                        </span>
                        <Button size="sm" className="rounded-full gap-2 px-5">
                          <Play className="h-3 w-3 fill-current" /> Continue
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-none shadow-sm rounded-xl bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="font-headline text-lg">Live Events</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {upcomingSessions.map((session) => (
                  <div key={session.id} className="group p-3 rounded-xl border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-headline font-bold text-sm leading-tight group-hover:text-primary transition-colors">{session.title}</h4>
                      <Badge variant={session.status === "Live in 2h" ? "default" : "outline"} className="text-[10px] uppercase px-1.5">
                        {session.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><CalendarIcon className="h-3 w-3" /> {session.time}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {session.duration}</span>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full rounded-xl" asChild>
                  <Link href="/live">Browse All Events</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm rounded-xl bg-primary text-primary-foreground overflow-hidden relative">
              <CardContent className="p-6 relative z-10">
                <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center mb-4">
                  <Trophy className="h-6 w-6" />
                </div>
                <h3 className="font-headline text-xl font-bold mb-2">Social Impact Challenge</h3>
                <p className="text-primary-foreground/80 text-sm mb-4">Join our latest sandbox competition and help build tools for local food banks.</p>
                <Button variant="secondary" className="w-full rounded-xl font-bold">Join Competition</Button>
              </CardContent>
              <div className="absolute top-[-20%] right-[-10%] h-40 w-40 bg-white/10 rounded-full blur-3xl" />
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
