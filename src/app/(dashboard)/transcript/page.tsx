
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  BarChart3, 
  CheckCircle2, 
  RotateCcw, 
  Award, 
  BookOpen, 
  ChevronRight,
  Search
} from "lucide-react"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { cn } from "@/lib/utils"

const transcriptData = [
  {
    id: "c1",
    courseTitle: "Professional Next.js Architecture",
    instructor: "Sarah Jenkins",
    overallStatus: "Passed",
    completionDate: "Oct 24, 2024",
    averageScore: 94,
    modules: [
      { id: "m1", title: "Server Components Deep Dive", status: "Pass", score: 100, attempts: 1 },
      { id: "m2", title: "Streaming & Suspense", status: "Pass", score: 85, attempts: 2 },
      { id: "m3", title: "Advanced Data Fetching", status: "Pass", score: 98, attempts: 1 }
    ]
  },
  {
    id: "c2",
    courseTitle: "UI Design for Social Good",
    instructor: "David Miller",
    overallStatus: "In Progress",
    completionDate: "-",
    averageScore: 72,
    modules: [
      { id: "m4", title: "Color Theory & Accessibility", status: "Pass", score: 90, attempts: 1 },
      { id: "m5", title: "Component Systems", status: "Retake Required", score: 55, attempts: 2 },
      { id: "m6", title: "Interactive Prototyping", status: "Pending", score: 0, attempts: 0 }
    ]
  }
]

export default function AcademicTranscript() {
  const [searchQuery, setSearchQuery] = React.useState("")

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-headline font-bold">Academic Transcript</h1>
          <p className="text-muted-foreground">Comprehensive record of your course assessments and certifications.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search transcript..." 
            className="pl-10 rounded-xl bg-white border-none shadow-sm h-11"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Stats Section - Horizontal Scroll on Mobile */}
      <div className="flex overflow-x-auto pb-4 sm:pb-0 gap-6 scrollbar-hide snap-x snap-mandatory">
        <Card className="min-w-[70vw] sm:min-w-0 sm:flex-1 border-none shadow-sm rounded-2xl bg-white snap-center">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Overall Average</p>
              <p className="text-2xl font-headline font-bold">83%</p>
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-[70vw] sm:min-w-0 sm:flex-1 border-none shadow-sm rounded-2xl bg-white snap-center">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Modules Passed</p>
              <p className="text-2xl font-headline font-bold">14 / 18</p>
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-[70vw] sm:min-w-0 sm:flex-1 border-none shadow-sm rounded-2xl bg-white snap-center">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
              <RotateCcw className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Active Retakes</p>
              <p className="text-2xl font-headline font-bold">2</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Course Detail Sections - Horizontal Carousel on Mobile */}
      <div className="space-y-6">
        <h3 className="text-lg font-headline font-bold flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" /> Enrollment History
        </h3>
        <div className="flex sm:flex-col gap-6 overflow-x-auto sm:overflow-x-visible pb-8 sm:pb-0 scrollbar-hide snap-x snap-mandatory">
          {transcriptData.map((course) => (
            <Card key={course.id} className="min-w-[90vw] sm:min-w-0 snap-center border-none shadow-sm rounded-3xl bg-white overflow-hidden">
              <CardHeader className="p-6 lg:p-8 border-b bg-slate-50/50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h2 className="text-lg lg:text-xl font-headline font-bold">{course.courseTitle}</h2>
                      <Badge variant={course.overallStatus === "Passed" ? "default" : "secondary"} className="rounded-md text-[10px] font-bold uppercase tracking-wider">
                        {course.overallStatus}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">Instructor: {course.instructor}</p>
                  </div>
                  <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto">
                    <div className="text-left md:text-right">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Avg. Score</p>
                      <p className="text-lg font-bold text-primary">{course.averageScore}%</p>
                    </div>
                    {course.overallStatus === "Passed" ? (
                      <Button variant="outline" size="sm" className="rounded-xl gap-2 font-bold h-10" asChild>
                        <Link href="/certificates">
                          <Award className="h-4 w-4" /> Certificate
                        </Link>
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" className="rounded-xl gap-2 font-bold h-10" asChild>
                        <Link href={`/courses/${course.id}/lessons/1`}>
                          <BookOpen className="h-4 w-4" /> Resume
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[600px] sm:min-w-0">
                    <thead className="bg-slate-50/50 border-b">
                      <tr className="text-[9px] uppercase font-bold tracking-[0.15em] text-muted-foreground">
                        <th className="px-6 py-4">Module Name</th>
                        <th className="px-6 py-4 text-center">Status</th>
                        <th className="px-6 py-4 text-center">Score</th>
                        <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {course.modules.map((mod) => (
                        <tr key={mod.id} className="hover:bg-slate-50/30 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-bold text-sm truncate max-w-[150px] sm:max-w-none">{mod.title}</p>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <Badge 
                              variant="outline" 
                              className={cn(
                                "rounded-full px-3 py-0.5 text-[9px] font-bold border-none",
                                mod.status === "Pass" ? "bg-green-100 text-green-700" :
                                mod.status === "Retake Required" ? "bg-red-100 text-red-700" :
                                "bg-slate-100 text-slate-700"
                              )}
                            >
                              {mod.status}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="inline-flex flex-col items-center gap-1">
                              <span className="text-xs font-bold">{mod.score}%</span>
                              <Progress value={mod.score} className="h-1 w-12" />
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Button variant="ghost" size="sm" className="h-8 rounded-lg text-primary font-bold text-xs" asChild>
                              <Link href={`/courses/${course.id}/lessons/${mod.id}`}>
                                {mod.status === "Retake Required" ? "Retake" : "Review"} <ChevronRight className="h-3.5 w-3.5 ml-1" />
                              </Link>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
