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
  PlusCircle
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
    enrolled: false,
    image: "https://picsum.photos/seed/ai/600/400"
  },
  {
    id: "4",
    title: "Fullstack Ruby on Rails",
    description: "Build robust applications quickly with the most productive web framework.",
    instructor: "Greg Thompson",
    duration: "24 Hours",
    lessons: 22,
    type: "Scheduled",
    category: "Backend",
    enrolled: false,
    image: "https://picsum.photos/seed/rails/600/400"
  },
  {
    id: "5",
    title: "Cloud Infrastructure for Non-Profits",
    description: "Scale your impact with secure and affordable cloud architectures.",
    instructor: "Michael Chen",
    duration: "14 Hours",
    lessons: 10,
    type: "Self-Paced",
    category: "Backend",
    enrolled: false,
    image: "https://picsum.photos/seed/cloud/600/400"
  }
]

export default function CourseCatalog() {
  const [courses, setCourses] = React.useState(initialCourses)
  const [activeCategory, setActiveCategory] = React.useState("All")
  const [searchQuery, setSearchQuery] = React.useState("")

  const filteredCourses = courses.filter(course => {
    const matchesCategory = activeCategory === "All" || course.category === activeCategory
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
    <div className="space-y-8 animate-in fade-in duration-500">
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
              className="pl-9 rounded-xl border-none shadow-sm bg-white" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" className="rounded-xl gap-2 bg-white border-none shadow-sm">
            <Filter className="h-4 w-4" /> Filters
          </Button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {["All", "Web Dev", "AI", "Impact", "Backend", "Design"].map((cat) => (
          <Button 
            key={cat}
            variant={activeCategory === cat ? "default" : "secondary"}
            onClick={() => setActiveCategory(cat)}
            className="rounded-full px-6 transition-all h-9 whitespace-nowrap"
          >
            {cat}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredCourses.map((course) => (
          <Card key={course.id} className="group border-none shadow-sm rounded-xl overflow-hidden bg-white hover:shadow-md transition-all duration-300">
            <div className="relative aspect-video overflow-hidden">
              <Image 
                src={course.image} 
                alt={course.title} 
                fill 
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 left-3 flex gap-2">
                <Badge className="bg-white/90 text-foreground backdrop-blur-sm border-none shadow-sm">
                  {course.category}
                </Badge>
                <Badge variant={course.type === "Scheduled" ? "default" : "secondary"} className="shadow-sm">
                  {course.type}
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
                <div className="flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" /> {course.lessons} Lessons
                </div>
              </div>
            </CardContent>
            <CardFooter className="p-5 pt-0">
              {course.enrolled ? (
                <Button variant="secondary" className="w-full rounded-xl gap-2 font-bold" asChild>
                  <Link href={`/courses/${course.id}/lessons/1`}>
                    <Check className="h-4 w-4 text-primary" /> Start Learning
                  </Link>
                </Button>
              ) : (
                <Button onClick={() => handleEnroll(course.id)} className="w-full rounded-xl font-bold gap-2">
                  <PlusCircle className="h-4 w-4" /> Enroll Now
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
        {filteredCourses.length === 0 && (
          <div className="col-span-full py-12 text-center">
            <p className="text-muted-foreground">No courses found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  )
}