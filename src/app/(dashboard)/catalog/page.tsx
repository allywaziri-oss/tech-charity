
"use client"

import * as React from "react"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { 
  Search, 
  Filter, 
  Clock, 
  User, 
  BookOpen, 
  Check,
  PlusCircle,
  Briefcase
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"

const initialCourses = [
  {
    id: "1",
    title: "Introduction to Charity Tech",
    description: "Learn how technology can amplify social impact through modern web tools.",
    instructor: "David Miller",
    duration: "12 Hours",
    lessons: 8,
    type: "Self-Paced",
    category: "Impact",
    industry: "Non-Profit",
    enrolled: true,
    image: "https://picsum.photos/seed/charity/600/400"
  },
  {
    id: "2",
    title: "Next.js 15 for Beginners",
    description: "Master the latest Next.js features like Server Components and Server Actions.",
    instructor: "Sarah Jenkins",
    duration: "18 Hours",
    lessons: 15,
    type: "Scheduled",
    category: "Web Dev",
    industry: "Technology",
    enrolled: false,
    image: "https://picsum.photos/seed/nextjs/600/400"
  },
  {
    id: "3",
    title: "AI Ethics in Modern Computing",
    description: "Deep dive into the societal and ethical implications of large language models.",
    instructor: "Dr. Elena Vance",
    duration: "6 Hours",
    lessons: 4,
    type: "Self-Paced",
    category: "AI",
    industry: "Technology",
    enrolled: false,
    image: "https://picsum.photos/seed/ai/600/400"
  }
]

export default function CourseCatalog() {
  const [courses, setCourses] = React.useState(initialCourses)
  const [activeCategory, setActiveCategory] = React.useState("All")
  const [searchQuery, setSearchQuery] = React.useState("")

  const filteredCourses = courses.filter(course => {
    const matchesCategory = activeCategory === "All" || course.category === activeCategory || course.industry === activeCategory
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         course.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleEnroll = (id: string) => {
    setCourses(prev => prev.map(c => c.id === id ? { ...c, enrolled: true } : c))
    toast({
      title: "Successfully Enrolled",
      description: "You can now start learning from your dashboard.",
    })
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-headline font-bold text-foreground">Course Catalog</h1>
          <p className="text-muted-foreground mt-1">Discover courses tailored to help you build a better future.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search courses..." 
              className="pl-9 rounded-xl border-none shadow-sm bg-white h-11" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" className="rounded-xl gap-2 bg-white border-none shadow-sm h-11">
            <Filter className="h-4 w-4" /> Filters
          </Button>
        </div>
      </div>

      {/* Categories Horizontal Scroll */}
      <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide snap-x">
        {["All", "Web Dev", "AI", "Impact", "Technology", "Non-Profit"].map((cat) => (
          <Button 
            key={cat}
            variant={activeCategory === cat ? "default" : "secondary"}
            onClick={() => setActiveCategory(cat)}
            className="rounded-full px-6 transition-all h-9 whitespace-nowrap snap-start"
          >
            {cat}
          </Button>
        ))}
      </div>

      {/* Courses Grid with Mobile Horizontal Scroll */}
      <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-x-auto sm:overflow-x-visible pb-8 sm:pb-0 scrollbar-hide snap-x snap-mandatory">
        {filteredCourses.map((course) => (
          <Card key={course.id} className="min-w-[85vw] sm:min-w-0 snap-center group border-none shadow-sm rounded-2xl overflow-hidden bg-white hover:shadow-md transition-all duration-300">
            <div className="relative aspect-video overflow-hidden">
              <Image 
                src={course.image} 
                alt={course.title} 
                fill 
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                data-ai-hint="course thumbnail"
              />
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                <Badge className="bg-white/90 text-foreground backdrop-blur-sm border-none shadow-sm">
                  {course.category}
                </Badge>
                <Badge variant="secondary" className="bg-primary/10 text-primary border-none text-[10px]">
                  <Briefcase className="h-3 w-3 mr-1" /> {course.industry}
                </Badge>
              </div>
            </div>
            <CardHeader className="p-5 pb-2">
              <h3 className="text-lg font-headline font-bold leading-snug group-hover:text-primary transition-colors line-clamp-2 min-h-[3.5rem]">
                {course.title}
              </h3>
            </CardHeader>
            <CardContent className="p-5 pt-0">
              <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                {course.description}
              </p>
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" /> {course.instructor}
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> {course.duration}
                </div>
              </div>
            </CardContent>
            <CardFooter className="p-5 pt-0">
              {course.enrolled ? (
                <Button variant="secondary" className="w-full rounded-xl gap-2 font-bold h-11" asChild>
                  <Link href={`/courses/${course.id}/lessons/1`}>
                    <Check className="h-4 w-4 text-primary" /> Start Learning
                  </Link>
                </Button>
              ) : (
                <Button onClick={() => handleEnroll(course.id)} className="w-full rounded-xl font-bold gap-2 h-11">
                  <PlusCircle className="h-4 w-4" /> Enroll Now
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
        {filteredCourses.length === 0 && (
          <div className="col-span-full py-20 text-center space-y-4">
            <div className="h-20 w-20 rounded-full bg-slate-50 flex items-center justify-center mx-auto">
              <BookOpen className="h-10 w-10 text-slate-300" />
            </div>
            <p className="text-slate-400 font-medium">No courses found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  )
}
