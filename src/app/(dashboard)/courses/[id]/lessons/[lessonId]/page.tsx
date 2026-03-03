"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Zap
} from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"

const mockLesson = {
  id: "1",
  title: "Building Real-time Dashboards",
  type: "sandbox", 
  duration: 20, 
  description: "In this interactive lesson, you'll build a live donation tracker for a local charity using Next.js Server Actions.",
  instructions: "1. Create a new Server Action in `actions.ts`\n2. Use `revalidatePath` to update the UI\n3. Implement an optimistic UI update for the donation total.",
  videoUrl: "https://player.vimeo.com/video/123456789",
}

const initialCode = "// Write your code here...\n\nexport async function submitDonation(amount: number) {\n  'use server';\n  // TODO: Implement action\n}"

export default function LessonViewer() {
  const params = useParams()
  const router = useRouter()
  const [isStarted, setIsStarted] = React.useState(false)
  const [timeLeft, setTimeLeft] = React.useState(mockLesson.duration * 60)
  const [code, setCode] = React.useState(initialCode)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isCompleted, setIsCompleted] = React.useState(false)
  const [nextLessonCountdown, setNextLessonCountdown] = React.useState<number | null>(null)

  // Timer effect: Only runs when session is started and not completed
  React.useEffect(() => {
    if (!isStarted || timeLeft <= 0 || isCompleted) return
    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [isStarted, timeLeft, isCompleted])

  // Countdown to next lesson once approved
  React.useEffect(() => {
    if (nextLessonCountdown === null || nextLessonCountdown <= 0) return
    const timer = setInterval(() => {
      setNextLessonCountdown(prev => (prev !== null ? prev - 1 : null))
    }, 1000)
    return () => clearInterval(timer)
  }, [nextLessonCountdown])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleStartSession = () => {
    setIsStarted(true)
    toast({
      title: "Session Started",
      description: "Good luck with your challenge!",
    })
  }

  const handleSubmit = () => {
    setIsSubmitting(true)
    // Simulated test run
    setTimeout(() => {
      setIsSubmitting(false)
      setIsCompleted(true)
      toast({
        title: "Session Approved!",
        description: "Excellent work! Your code passed all validation tests.",
      })
    }, 2000)
  }

  const handleReset = () => {
    setCode(initialCode)
    setIsCompleted(false)
    setIsStarted(false)
    setTimeLeft(mockLesson.duration * 60)
    setNextLessonCountdown(null)
  }

  const handleNextLesson = () => {
    setNextLessonCountdown(5)
    toast({
      title: "Preparing Next Session",
      description: "Your next module will load in 5 seconds.",
    })
  }

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-120px)] animate-in fade-in duration-500 relative">
      {/* Start Session Overlay */}
      {!isStarted && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-2xl border-2 border-dashed border-primary/20 m-[-8px]">
          <Card className="max-w-md border-none shadow-2xl rounded-3xl overflow-hidden animate-in zoom-in-95 duration-300">
            <CardHeader className="text-center bg-primary/5 pb-8 pt-10">
              <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Zap className="h-10 w-10 text-primary animate-pulse" />
              </div>
              <CardTitle className="text-2xl font-headline font-bold">Ready to Start?</CardTitle>
              <CardDescription>Estimated time: {mockLesson.duration} minutes</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-6 text-center">
              <p className="text-muted-foreground">
                This sandbox session will test your skills in building real-time dashboards with Server Actions.
              </p>
              <Button onClick={handleStartSession} className="w-full h-14 rounded-2xl text-lg font-bold gap-3 shadow-lg shadow-primary/20">
                <Play className="h-5 w-5 fill-current" /> Start New Session
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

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
          <div className={`flex items-center gap-2 font-code font-bold text-xl px-4 py-2 rounded-xl border transition-colors ${
            timeLeft < 300 ? 'text-destructive bg-destructive/5 border-destructive/10' : 'text-primary bg-primary/5 border-primary/10'
          }`}>
            <Clock className="h-5 w-5" />
            {formatTime(timeLeft)}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-xl" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" /> Reset
            </Button>
            <Button 
              className="rounded-xl px-6 gap-2" 
              onClick={handleNextLesson}
              disabled={!isCompleted || nextLessonCountdown !== null}
            >
              {nextLessonCountdown !== null ? `Loading in ${nextLessonCountdown}s` : "Next Lesson"} 
              <ArrowRight className="h-4 w-4" />
            </Button>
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
              <pre className="bg-background/50 p-4 rounded-xl font-body whitespace-pre-wrap border border-border/50 text-sm">
                {mockLesson.instructions}
              </pre>
            </div>
            
            <div className="pt-6 border-t">
              <h4 className="font-headline font-bold text-foreground mb-4 font-headline">Session Goals</h4>
              <div className="space-y-3">
                {[
                  "Understand Server Actions", 
                  "Implement Optimistic Updates", 
                  "Handle Server Validation"
                ].map((obj, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-background/50 border border-border/40">
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 ${
                      isCompleted ? 'bg-primary text-white' : 'bg-primary/10 text-primary'
                    }`}>
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium">{obj}</span>
                  </div>
                ))}
              </div>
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
              placeholder="// Type your solution here..."
              disabled={!isStarted || isCompleted}
            />
            
            <div className="h-40 bg-black/40 border-t border-white/5 p-4 font-code text-[11px] overflow-y-auto">
              <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                <div className="text-primary font-bold">OUTPUT CONSOLE</div>
                {isCompleted && <Badge className="bg-green-500/20 text-green-400 border-none text-[9px]">SESSION APPROVED</Badge>}
              </div>
              {isSubmitting ? (
                <div className="text-white/40 animate-pulse flex items-center gap-2">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Running tests on your server action...
                </div>
              ) : isCompleted ? (
                <div className="space-y-1">
                  <div className="text-green-400">✓ Test Case 1: submitDonation defined</div>
                  <div className="text-green-400">✓ Test Case 2: Server Action directive found</div>
                  <div className="text-green-400">✓ Test Case 3: Optimistic UI verified</div>
                  <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-green-300">
                    Excellent work! You've successfully completed this module. Click 'Next Lesson' to continue your journey.
                  </div>
                </div>
              ) : (
                <div className="text-white/60">
                  {isStarted ? "Waiting for your code... Click 'Run Sandbox' to verify." : "Please start the session to begin."}
                </div>
              )}
            </div>
          </CardContent>
          <div className="p-4 bg-[#252526] border-t border-white/5 flex justify-between items-center">
            <div className="text-xs text-white/40 italic">
              {isStarted ? "Session Active" : "Session Pending"}
            </div>
            <Button 
              onClick={handleSubmit} 
              disabled={!isStarted || isSubmitting || isCompleted}
              className="rounded-xl font-bold gap-2 px-8"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isCompleted ? (
                <Sparkles className="h-4 w-4" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {isCompleted ? "Success!" : isSubmitting ? "Testing..." : "Run Sandbox"}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
