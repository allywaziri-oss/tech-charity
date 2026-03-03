
"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Play, 
  FileText, 
  Terminal, 
  Clock, 
  ArrowLeft, 
  ArrowRight,
  Maximize2,
  Send,
  Loader2,
  CheckCircle2
} from "lucide-react"
import Link from "next/link"

const mockLesson = {
  id: "1",
  title: "Building Real-time Dashboards",
  type: "sandbox", // video, document, sandbox
  duration: 20, // minutes
  description: "In this interactive lesson, you'll build a live donation tracker for a local charity using Next.js Server Actions.",
  instructions: "1. Create a new Server Action in `actions.ts`\n2. Use `revalidatePath` to update the UI\n3. Implement a optimistic UI update for the donation total.",
  videoUrl: "https://player.vimeo.com/video/123456789",
}

export default function LessonViewer() {
  const params = useParams()
  const router = useRouter()
  const [timeLeft, setTimeLeft] = React.useState(mockLesson.duration * 60)
  const [code, setCode] = React.useState("// Write your code here...\n\nexport async function submitDonation(amount: number) {\n  'use server';\n  // TODO: Implement action\n}")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isCompleted, setIsCompleted] = React.useState(false)

  React.useEffect(() => {
    if (mockLesson.type !== 'sandbox' || timeLeft <= 0) return
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [timeLeft])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleSubmit = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      setIsCompleted(true)
    }, 2000)
  }

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-120px)] animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full">
            <Link href="/catalog"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div>
            <h1 className="text-2xl font-headline font-bold text-foreground">{mockLesson.title}</h1>
            <p className="text-sm text-muted-foreground">Module 4: Real-time Features</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-primary font-code font-bold text-xl bg-primary/5 px-4 py-2 rounded-xl">
            <Clock className="h-5 w-5" />
            {formatTime(timeLeft)}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-xl">Previous</Button>
            <Button className="rounded-xl px-6 gap-2">Next Lesson <ArrowRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
        {/* Left Panel: Content/Instructions */}
        <Card className="border-none shadow-sm rounded-2xl bg-white overflow-hidden flex flex-col">
          <CardHeader className="border-b bg-background/30 pb-4">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 gap-1.5">
                <Terminal className="h-3 w-3" /> Sandbox Mode
              </Badge>
              <Button variant="ghost" size="icon" className="h-8 w-8"><Maximize2 className="h-4 w-4" /></Button>
            </div>
            <CardTitle className="font-headline text-lg mt-2">Instructions</CardTitle>
          </CardHeader>
          <CardContent className="p-6 overflow-y-auto space-y-6">
            <div className="prose prose-sm max-w-none">
              <p className="text-muted-foreground font-body text-lg leading-relaxed">
                {mockLesson.description}
              </p>
              <h4 className="font-headline font-bold text-foreground mt-6 mb-2">Step-by-Step</h4>
              <pre className="bg-background/50 p-4 rounded-xl font-body whitespace-pre-wrap border border-border/50">
                {mockLesson.instructions}
              </pre>
            </div>
            
            <div className="pt-6 border-t">
              <h4 className="font-headline font-bold text-foreground mb-4">Learning Objectives</h4>
              <ul className="space-y-2">
                {["Understand Server Actions", "Implement Optimistic Updates", "Handle Server Validation"].map((obj, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Right Panel: Sandbox / Code Editor */}
        <Card className="border-none shadow-sm rounded-2xl bg-[#1e1e1e] overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-[#252526] border-b border-white/5">
            <div className="flex gap-1">
              <div className="h-3 w-3 rounded-full bg-red-500/50" />
              <div className="h-3 w-3 rounded-full bg-yellow-500/50" />
              <div className="h-3 w-3 rounded-full bg-green-500/50" />
            </div>
            <span className="text-[10px] uppercase font-bold text-white/40 tracking-widest">actions.ts</span>
            <div className="w-12" />
          </div>
          <CardContent className="p-0 flex-1 flex flex-col min-h-0">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-1 bg-transparent text-white p-6 font-code text-sm outline-none resize-none selection:bg-primary/30"
              spellCheck={false}
            />
            
            <div className="h-32 bg-black/40 border-t border-white/5 p-4 font-code text-[11px] overflow-y-auto">
              <div className="text-primary font-bold mb-2">OUTPUT CONSOLE</div>
              {isCompleted ? (
                <div className="text-green-400">✓ All tests passed! Donation action successfully implemented.</div>
              ) : (
                <div className="text-white/60">Waiting for submission...</div>
              )}
            </div>
          </CardContent>
          <div className="p-4 bg-[#252526] border-t border-white/5 flex justify-between items-center">
            <div className="text-xs text-white/40 italic">Changes saved automatically</div>
            <Button 
              onClick={handleSubmit} 
              disabled={isSubmitting || isCompleted}
              className="rounded-xl font-bold gap-2 px-8"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : isCompleted ? <CheckCircle2 className="h-4 w-4" /> : <Send className="h-4 w-4" />}
              {isCompleted ? "Completed" : isSubmitting ? "Running Tests..." : "Run Sandbox"}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
