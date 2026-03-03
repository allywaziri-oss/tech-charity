
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { 
  Plus, 
  MoreVertical, 
  Edit3, 
  Trash2, 
  Eye, 
  Search, 
  Users, 
  BookOpen, 
  TrendingUp 
} from "lucide-react"
import Link from "next/link"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const courses = [
  {
    id: "1",
    title: "Introduction to Charity Tech",
    students: 124,
    modules: 8,
    status: "Published",
    lastModified: "2 days ago"
  },
  {
    id: "2",
    title: "Next.js 15 for Beginners",
    students: 342,
    modules: 15,
    status: "Published",
    lastModified: "5 hours ago"
  },
  {
    id: "3",
    title: "AI Ethics in Modern Computing",
    students: 89,
    modules: 4,
    status: "Draft",
    lastModified: "Just now"
  }
]

export default function AdminCourses() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-headline font-bold text-foreground">Course Editor</h1>
          <p className="text-muted-foreground mt-1">Create and manage your curriculum and modules.</p>
        </div>
        <Button className="rounded-xl gap-2 h-11 px-6 font-bold" asChild>
          <Link href="/admin/courses/new/editor">
            <Plus className="h-5 w-5" /> Create New Course
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm rounded-xl bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Courses</p>
              <p className="text-2xl font-headline font-bold">12</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm rounded-xl bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Students</p>
              <p className="text-2xl font-headline font-bold">1,482</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm rounded-xl bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Avg. Completion</p>
              <p className="text-2xl font-headline font-bold">68%</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
        <CardHeader className="border-b border-background px-6 py-4 flex flex-row items-center justify-between">
          <CardTitle className="font-headline text-lg">Active Curriculum</CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search..." className="pl-9 h-9 rounded-lg bg-background border-none" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-background text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-4 font-bold">Course Title</th>
                  <th className="px-6 py-4 font-bold">Enrollment</th>
                  <th className="px-6 py-4 font-bold">Modules</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold">Last Modified</th>
                  <th className="px-6 py-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-background">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-background/30 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="font-headline font-bold group-hover:text-primary transition-colors cursor-pointer">
                        {course.title}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-2"><Users className="h-3.5 w-3.5" /> {course.students}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {course.modules} Modules
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={course.status === "Published" ? "default" : "secondary"} className="rounded-md font-medium">
                        {course.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground italic">
                      {course.lastModified}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/admin/courses/${course.id}/editor`}>
                            <Edit3 className="h-4 w-4" />
                          </Link>
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl">
                            <DropdownMenuItem className="gap-2"><Eye className="h-4 w-4" /> Preview</DropdownMenuItem>
                            <DropdownMenuItem className="gap-2 text-destructive"><Trash2 className="h-4 w-4" /> Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
