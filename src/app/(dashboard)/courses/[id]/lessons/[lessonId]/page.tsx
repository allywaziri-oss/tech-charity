
"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { 
  Play, 
  Terminal, 
  Clock, 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  Zap,
  HelpCircle,
  Trophy,
  Loader2,
  FileText,
  AlertCircle,
  RotateCcw
} from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

const mockLesson = {
  id: "1",
  title: "Building Real-time Dashboards",
  module: "Module 4: Advanced React Patterns",
  duration: 20, 
  description: "Learn to build high-performance, real-time donation trackers using Next.js Server Components and optimistic UI updates.",
  instructions: "1. Define a Server Action for data mutations.\n2. Use useOptimistic hook to provide instant feedback.\n3. Integrate revalidatePath to keep data fresh.",
}

const initialQuizQuestions = [
  {
    id: 1,
    question: "What is the primary benefit of using Server Actions for form submissions?",
    options: ["Client-side only execution", "Zero-JS form handling and progressive enhancement", "Faster CSS rendering", "Automatically minifies images"],
    answer: 1
  },
  {
    id: 2,
    question: "Which hook is used for implementing Optimistic UI updates in React?",
    options: ["useEffect", "useMemo", "useOptimistic", "useLayoutEffect"],
    answer: 2
  }
]

export default function LessonViewer() {
  const [mounted, setMounted] = React.useState(false)
  const [isStarted, setIsStarted] = React.useState(false)
  const [timeLeft, setTimeLeft] = React.useState(mockLesson.duration * 60)
  const [isCompleted, setIsCompleted] = React.useState(false)
  const [quizResult, setQuizResult] = React.useState<'pass' | 'fail' | null>(null)
  const [selectedAnswers, setSelectedAnswers] = React.useState<Record<number, number>>({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState("instructions")

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    if (!isStarted || timeLeft <= 0 || isCompleted) return
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [isStarted, timeLeft, isCompleted])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleStart = () => {
    setIsStarted(true)
    toast({ title: "Focus Mode Active", description: "Your session has started." })
  }

  const handleQuizSubmit = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      let correctCount = 0
      initialQuizQuestions.forEach(q => {
        if (selectedAnswers[q.id] === q.answer) correctCount++
      })
      
      const passed = correctCount === initialQuizQuestions.length
      setQuizResult(passed ? 'pass' : 'fail')
      setIsSubmitting(false)
      
      if (passed) {
        toast({ title: "Module Passed!", description: "Excellent work! You can proceed." })
        // Delay before marking as complete for animation
        setTimeout(() => setIsCompleted(true), 1500)
      } else {
        toast({ 
          title: "Try Again", 
          description: "Review the material and retake the quiz.",
          variant: "destructive"
        })
      }
    }, 1000)
  }

  const handleRetryQuiz = () => {
    setQuizResult(null)
    setSelectedAnswers({})
  }

  if (!mounted) return null

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] relative animate-in fade-in duration-500 overflow-hidden">
      {!isStarted && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-md rounded-3xl m-[-1rem] p-4">
          <Card className="max-w-md w-full border-none shadow-2xl rounded-3xl overflow-hidden">
            <CardHeader className="text-center bg-primary/5 pb-6 lg:pb-8 pt-8 lg:pt-10">
              <div className="h-16 w-16 lg:h-20 lg:w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-bounce">
                <Zap className="h-8 w-8 lg:h-10 lg:w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl lg:text-3xl font-headline">Focus Mode Ready</CardTitle>
              <CardDescription>Estimated: {mockLesson.duration} mins</CardDescription>
            </CardHeader>
            <CardContent className="p-6 lg:p-8 text-center space-y-6">
              <p className="text-sm lg:text-base text-muted-foreground leading-relaxed">
                Unlock the interactive sandbox and knowledge check. No distractions.
              </p>
              <Button onClick={handleStart} className="w-full h-12 lg:h-14 rounded-2xl text-base lg:text-lg font-bold shadow-lg shadow-primary/20">
                <Play className="h-5 w-5 mr-2 fill-current" /> Begin Session
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 lg:p-4 bg-white/50 backdrop-blur-sm rounded-2xl border mb-4 lg:mb-6 shrink-0 gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="rounded-full h-8 w-8 lg:h-10 lg:w-10">
            <Link href="/dashboard"><ArrowLeft className="h-4 w-4 lg:h-5 lg:w-5" /></Link>
          </Button>
          <div className="min-w-0">
            <h1 className="text-sm lg:text-xl font-headline font-bold truncate">{mockLesson.title}</h1>
            <p className="text-[10px] lg:text-xs text-muted-foreground uppercase tracking-widest font-bold truncate">{mockLesson.module}</p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 lg:gap-6">
          <div className={cn(
            "flex items-center gap-2 font-code font-bold text-sm lg:text-lg px-3 lg:px-4 py-1.5 lg:py-2 rounded-xl border",
            timeLeft < 300 ? 'text-destructive bg-destructive/5 animate-pulse' : 'text-primary bg-primary/5'
          )}>
            <Clock className="h-4 w-4 lg:h-5 lg:w-5" /> {formatTime(timeLeft)}
          </div>
          <Button 
            className="rounded-xl px-4 lg:px-6 gap-2 text-xs lg:text-sm h-9 lg:h-11 flex-1 sm:flex-none" 
            disabled={!isCompleted}
            asChild={isCompleted}
          >
            {isCompleted ? (
              <Link href="/courses/1/evaluation">Course Evaluation <ArrowRight className="h-4 w-4" /></Link>
            ) : (
              <span>Locked <ArrowRight className="h-4 w-4 opacity-50" /></span>
            )}
          </Button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 min-h-0 overflow-y-auto lg:overflow-hidden p-1">
        <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden flex flex-col h-full">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="bg-background/50 p-1 mx-4 lg:mx-6 mt-4 lg:mt-6 rounded-xl border h-10 lg:h-12 w-fit">
              <TabsTrigger value="instructions" className="rounded-lg px-4 lg:px-6 text-xs lg:text-sm">Instructions</TabsTrigger>
              <TabsTrigger value="quiz" className="rounded-lg px-4 lg:px-6 text-xs lg:text-sm">Quiz</TabsTrigger>
            </TabsList>

            <TabsContent value="instructions" className="flex-1 overflow-y-auto p-4 lg:p-8 pt-4 lg:pt-6 space-y-6 lg:space-y-8">
              <div className="prose prose-sm max-w-none">
                <h3 className="text-xl lg:text-2xl font-headline font-bold text-foreground">What You'll Learn</h3>
                <p className="text-base lg:text-lg text-muted-foreground leading-relaxed">{mockLesson.description}</p>
                <div className="bg-primary/5 p-4 lg:p-6 rounded-2xl border border-primary/10 mt-6">
                  <h4 className="font-headline font-bold text-primary mb-3 text-sm lg:text-base">Step-by-Step Challenge</h4>
                  <pre className="text-xs lg:text-sm font-code whitespace-pre-wrap">{mockLesson.instructions}</pre>
                </div>
              </div>
              <div className="space-y-3 lg:space-y-4">
                <h4 className="font-headline font-bold text-sm lg:text-base">Progress Checklist</h4>
                {[
                  "Configure Server Action", 
                  "Implement useOptimistic", 
                  "Test real-time validation"
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 lg:p-4 rounded-xl bg-background/50 border">
                    <CheckCircle2 className={cn("h-4 w-4 lg:h-5 lg:w-5 transition-colors", isCompleted ? 'text-primary' : 'text-muted-foreground/30')} />
                    <span className="text-xs lg:text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="quiz" className="flex-1 overflow-y-auto p-4 lg:p-8 pt-4 lg:pt-6">
              {!quizResult ? (
                <div className="space-y-6 lg:space-y-8">
                  <div className="flex items-center gap-3 mb-4 lg:mb-6">
                    <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <HelpCircle className="h-4 w-4 lg:h-5 lg:w-5" />
                    </div>
                    <h3 className="text-lg lg:text-xl font-headline font-bold">Module Knowledge Check</h3>
                  </div>
                  {initialQuizQuestions.map((q) => (
                    <div key={q.id} className="space-y-3 lg:space-y-4">
                      <p className="font-medium text-base lg:text-lg">{q.id}. {q.question}</p>
                      <RadioGroup 
                        onValueChange={(val) => setSelectedAnswers({ ...selectedAnswers, [q.id]: parseInt(val) })}
                        className="grid grid-cols-1 gap-2 lg:gap-3"
                      >
                        {q.options.map((opt, idx) => (
                          <div key={idx} className="flex items-center space-x-3 p-3 lg:p-4 rounded-xl border border-border/60 hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer">
                            <RadioGroupItem value={idx.toString()} id={`q${q.id}-opt${idx}`} />
                            <Label htmlFor={`q${q.id}-opt${idx}`} className="flex-1 cursor-pointer text-xs lg:text-sm">{opt}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  ))}
                  <Button 
                    onClick={handleQuizSubmit} 
                    className="w-full h-10 lg:h-12 rounded-xl font-bold mt-4"
                    disabled={isSubmitting || Object.keys(selectedAnswers).length < initialQuizQuestions.length}
                  >
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify Understanding"}
                  </Button>
                </div>
              ) : quizResult === 'pass' ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 lg:p-8 space-y-4 lg:space-y-6 animate-in zoom-in-95">
                  <div className="h-16 w-16 lg:h-24 lg:w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Trophy className="h-8 w-8 lg:h-12 lg:w-12" />
                  </div>
                  <h3 className="text-xl lg:text-2xl font-headline font-bold text-foreground">Pass!</h3>
                  <p className="text-xs lg:text-sm text-muted-foreground max-w-sm">Great work! You've mastered the concepts. The next section is now available.</p>
                  <Button variant="outline" className="rounded-xl px-6 lg:px-8 h-10 lg:h-12 font-bold gap-2" asChild>
                    <Link href="/dashboard">Return to Dashboard</Link>
                  </Button>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 lg:p-8 space-y-4 lg:space-y-6 animate-in shake duration-500">
                  <div className="h-16 w-16 lg:h-20 lg:w-20 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
                    <AlertCircle className="h-8 w-8 lg:h-10 lg:w-10" />
                  </div>
                  <h3 className="text-xl lg:text-2xl font-headline font-bold text-foreground">Not quite there yet</h3>
                  <p className="text-xs lg:text-sm text-muted-foreground max-w-sm">You need a 100% score to pass this module. Review the instructions and try again.</p>
                  <Button onClick={handleRetryQuiz} className="rounded-xl px-6 lg:px-8 h-10 lg:h-12 font-bold gap-2">
                    <RotateCcw className="h-4 w-4" /> Try Again
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>

        <Card className="border-none shadow-sm rounded-3xl bg-[#1e1e1e] overflow-hidden flex flex-col relative h-[400px] lg:h-full">
          <div className="flex items-center justify-between px-4 lg:px-6 py-3 lg:py-4 bg-[#252526] border-b border-white/5">
            <div className="flex gap-1.5">
              <div className="h-2 w-2 lg:h-3 lg:w-3 rounded-full bg-red-500/50" />
              <div className="h-2 w-2 lg:h-3 lg:w-3 rounded-full bg-yellow-500/50" />
              <div className="h-2 w-2 lg:h-3 lg:w-3 rounded-full bg-green-500/50" />
            </div>
            <Badge variant="outline" className="border-white/20 text-white/60 bg-white/5 font-code text-[8px] lg:text-[10px] uppercase">actions.ts</Badge>
            <div className="w-8 lg:w-12" />
          </div>
          <CardContent className="p-0 flex-1 flex flex-col overflow-hidden">
            <textarea
              className="flex-1 bg-transparent text-white p-4 lg:p-8 font-code text-xs lg:text-sm outline-none resize-none selection:bg-primary/30"
              placeholder="// Implement your logic..."
              spellCheck={false}
              defaultValue={`export async function trackDonation(formData: FormData) {\n  'use server';\n  // Write code here...\n}`}
            />
            <div className="h-32 lg:h-48 bg-black/40 border-t border-white/5 p-4 lg:p-6 font-code text-[10px] lg:text-xs text-white/50 overflow-y-auto">
              <div className="flex items-center gap-2 text-primary font-bold mb-2 lg:mb-4 uppercase tracking-tighter">
                <Terminal className="h-3 w-3 lg:h-4 lg:w-4" /> Live Runtime
              </div>
              <p className="mb-0.5">{">"} Process started...</p>
              <p className="mb-0.5">{">"} Watching changes...</p>
              {isCompleted && <p className="text-green-400 mt-2">✓ Success: Server Action validated.</p>}
            </div>
          </CardContent>
          <div className="p-3 lg:p-6 bg-[#252526] border-t border-white/5 flex justify-end">
            <Button className="rounded-xl font-bold px-6 lg:px-8 h-10 lg:h-12 gap-2 shadow-lg shadow-black/20 text-xs lg:text-sm" disabled={isCompleted}>
              <Sparkles className="h-4 w-4" /> Run Tests
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
