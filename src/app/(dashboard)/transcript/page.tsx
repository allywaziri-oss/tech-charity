
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  FileText, 
  Download, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Award, 
  BarChart3, 
  ChevronRight,
  Search,
  BookOpen,
  Calendar
} from "lucide-react"
import { Input } from "@/components/ui/input"
import Link from "next/link"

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
            className="pl-10 rounded-xl bg-white border-none shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm rounded-2xl bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Overall Average</p>
              <p className="text-2xl font-headline font-bold">83%</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm rounded-2xl bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Modules Passed</p>
              <p className="text-2xl font-headline font-bold">14 / 18</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm rounded-2xl bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
              <RotateCcw className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Active Retakes</p>
              <p className="text-2xl font-headline font-bold">2</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        {transcriptData.map((course) => (
          <Card key={course.id} className="border-none shadow-sm rounded-3xl bg-white overflow-hidden">
            <CardHeader className="p-6 lg:p-8 border-b bg-slate-50/50">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl lg:text-2xl font-headline font-bold">{course.courseTitle}</h2>
                    <Badge variant={course.overallStatus === "Passed" ? "default" : "secondary"} className="rounded-md">
                      {course.overallStatus}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">Instructor: {course.instructor}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Avg. Score</p>
                    <p className="text-lg font-bold text-primary">{course.averageScore}%</p>
                  </div>
                  {course.overallStatus === "Passed" ? (
                    <Button variant="outline" className="rounded-xl gap-2 font-bold" asChild>
                      <Link href="/certificates">
                        <Award className="h-4 w-4" /> Download Certificate
                      </Link>
                    </Button>
                  ) : (
                    <Button variant="outline" className="rounded-xl gap-2 font-bold" asChild>
                      <Link href={`/courses/${course.id}/lessons/1`}>
                        <BookOpen className="h-4 w-4" /> Resume Course
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b">
                    <tr className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
                      <th className="px-8 py-4">Module Name</th>
                      <th className="px-8 py-4 text-center">Status</th>
                      <th className="px-8 py-4 text-center">Quiz Score</th>
                      <th className="px-8 py-4 text-center">Attempts</th>
                      <th className="px-8 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {course.modules.map((mod) => (
                      <tr key={mod.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-8 py-4">
                          <p className="font-bold text-sm">{mod.title}</p>
                        </td>
                        <td className="px-8 py-4 text-center">
                          <Badge 
                            variant="outline" 
                            className={cn(
                              "rounded-full px-3 py-0.5 text-[10px] font-bold border-none",
                              mod.status === "Pass" ? "bg-green-100 text-green-700" :
                              mod.status === "Retake Required" ? "bg-red-100 text-red-700" :
                              "bg-slate-100 text-slate-700"
                            )}
                          >
                            {mod.status}
                          </Badge>
                        </td>
                        <td className="px-8 py-4 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-sm font-bold">{mod.score}%</span>
                            <Progress value={mod.score} className="h-1 w-16" />
                          </div>
                        </td>
                        <td className="px-8 py-4 text-center">
                          <span className="text-xs font-medium text-muted-foreground">{mod.attempts}</span>
                        </td>
                        <td className="px-8 py-4 text-right">
                          {mod.status === "Retake Required" ? (
                            <Button variant="ghost" size="sm" className="text-primary font-bold hover:bg-primary/5" asChild>
                              <Link href={`/courses/${course.id}/lessons/${mod.id}`}>Retake Quiz <ChevronRight className="h-4 w-4" /></Link>
                            </Button>
                          ) : mod.status === "Pass" ? (
                            <div className="flex items-center justify-end text-green-600 gap-1.5 text-xs font-bold">
                              <CheckCircle2 className="h-4 w-4" /> Finalized
                            </div>
                          ) : (
                            <Button variant="ghost" size="sm" className="font-bold" asChild>
                              <Link href={`/courses/${course.id}/lessons/${mod.id}`}>Start <ChevronRight className="h-4 w-4" /></Link>
                            </Button>
                          )}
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
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ")
}
