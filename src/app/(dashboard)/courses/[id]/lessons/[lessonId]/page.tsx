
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
  FileText
} from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"

const mockLesson = {
  id: "1",
  title: "Building Real-time Dashboards",
  module: "Module 4: Advanced React Patterns",
  duration: 20, 
  description: "Learn to build high-performance, real-time donation trackers using Next.js Server Components and optimistic UI updates.",
  instructions: "1. Define a Server Action for data mutations.\n2. Use useOptimistic hook to provide instant feedback.\n3. Integrate revalidatePath to keep data fresh.",
}

const quizQuestions = [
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
  const [quizSubmitted, setQuizSubmitted] = React.useState(false)
  const [selectedAnswers, setSelectedAnswers] = React.useState<Record<number, number>>({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)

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
    toast({ title: "Focus Mode Active", description: "Your 20-minute session has started." })
  }

  const handleQuizSubmit = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      setQuizSubmitted(true)
      setIsSubmitting(false)
      toast({ title: "Quiz Passed!", description: "You've mastered the concepts of this module." })
    }, 1500)
  }

  const handleComplete = () => {
    setIsCompleted(true)
    toast({ title: "Lesson Complete", description: "Progress updated. You're ready for the next one!" })
  }

  if (!mounted) return null

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] relative animate-in fade-in duration-500">
      {!isStarted && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-md rounded-3xl m-[-1rem]">
          <Card className="max-w-md border-none shadow-2xl rounded-3xl overflow-hidden">
            <CardHeader className="text-center bg-primary/5 pb-8 pt-10">
              <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-bounce">
                <Zap className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-3xl font-headline">Ready for Focus Mode?</CardTitle>
              <CardDescription>Estimated time: {mockLesson.duration} minutes</CardDescription>
            </CardHeader>
            <CardContent className="p-8 text-center space-y-6">
              <p className="text-muted-foreground leading-relaxed">
                Start this session to unlock the interactive sandbox and the module quiz.
              </p>
              <Button onClick={handleStart} className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20">
                <Play className="h-5 w-5 mr-2 fill-current" /> Begin Interactive Session
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex items-center justify-between p-4 bg-white/50 backdrop-blur-sm rounded-2xl border mb-6 shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full">
            <Link href="/dashboard"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div>
            <h1 className="text-xl font-headline font-bold">{mockLesson.title}</h1>
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">{mockLesson.module}</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className={`flex items-center gap-2 font-code font-bold text-lg px-4 py-2 rounded-xl border ${
            timeLeft < 300 ? 'text-destructive bg-destructive/5 animate-pulse' : 'text-primary bg-primary/5'
          }`}>
            <Clock className="h-5 w-5" /> {formatTime(timeLeft)}
          </div>
          <Button 
            className="rounded-xl px-6 gap-2" 
            disabled={!isCompleted}
            asChild={isCompleted}
          >
            {isCompleted ? (
              <Link href="/dashboard">Next Session <ArrowRight className="h-4 w-4" /></Link>
            ) : (
              <span>Finish Tasks to Unlock <ArrowRight className="h-4 w-4" /></span>
            )}
          </Button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
        <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden flex flex-col">
          <Tabs defaultValue="instructions" className="flex-1 flex flex-col">
            <TabsList className="bg-background/50 p-1 mx-6 mt-6 rounded-xl border h-12 w-fit">
              <TabsTrigger value="instructions" className="rounded-lg px-6">Instructions</TabsTrigger>
              <TabsTrigger value="quiz" className="rounded-lg px-6">Module Quiz</TabsTrigger>
            </TabsList>

            <TabsContent value="instructions" className="flex-1 overflow-y-auto p-8 pt-6 space-y-8">
              <div className="prose prose-sm max-w-none">
                <h3 className="text-2xl font-headline font-bold text-foreground">What You'll Learn</h3>
                <p className="text-lg text-muted-foreground leading-relaxed">{mockLesson.description}</p>
                <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10 mt-6">
                  <h4 className="font-headline font-bold text-primary mb-3">Step-by-Step Challenge</h4>
                  <pre className="text-sm font-code whitespace-pre-wrap">{mockLesson.instructions}</pre>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="font-headline font-bold">Progress Checklist</h4>
                {[
                  "Configure Server Action", 
                  "Implement useOptimistic", 
                  "Test real-time validation"
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-background/50 border">
                    <CheckCircle2 className={`h-5 w-5 ${isCompleted ? 'text-primary' : 'text-muted-foreground/30'}`} />
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="quiz" className="flex-1 overflow-y-auto p-8 pt-6">
              {!quizSubmitted ? (
                <div className="space-y-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <HelpCircle className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-headline font-bold">Module Knowledge Check</h3>
                  </div>
                  {quizQuestions.map((q) => (
                    <div key={q.id} className="space-y-4">
                      <p className="font-medium text-lg">{q.id}. {q.question}</p>
                      <RadioGroup 
                        onValueChange={(val) => setSelectedAnswers({ ...selectedAnswers, [q.id]: parseInt(val) })}
                        className="grid grid-cols-1 gap-3"
                      >
                        {q.options.map((opt, idx) => (
                          <div key={idx} className="flex items-center space-x-3 p-4 rounded-xl border border-border/60 hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer">
                            <RadioGroupItem value={idx.toString()} id={`q${q.id}-opt${idx}`} />
                            <Label htmlFor={`q${q.id}-opt${idx}`} className="flex-1 cursor-pointer">{opt}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  ))}
                  <Button 
                    onClick={handleQuizSubmit} 
                    className="w-full h-12 rounded-xl font-bold"
                    disabled={isSubmitting || Object.keys(selectedAnswers).length < quizQuestions.length}
                  >
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify Understanding"}
                  </Button>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6 animate-in zoom-in-95">
                  <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Trophy className="h-12 w-12" />
                  </div>
                  <h3 className="text-2xl font-headline font-bold text-foreground">Quiz Passed!</h3>
                  <p className="text-muted-foreground max-w-sm">Great job! You've successfully validated your knowledge for this module. You can now complete the lesson.</p>
                  <Button onClick={handleComplete} className="rounded-xl px-8 h-12 font-bold gap-2">
                    <CheckCircle2 className="h-5 w-5" /> Mark Lesson as Complete
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>

        <Card className="border-none shadow-sm rounded-3xl bg-[#1e1e1e] overflow-hidden flex flex-col relative">
          <div className="flex items-center justify-between px-6 py-4 bg-[#252526] border-b border-white/5">
            <div className="flex gap-1.5">
              <div className="h-3 w-3 rounded-full bg-red-500/50" />
              <div className="h-3 w-3 rounded-full bg-yellow-500/50" />
              <div className="h-3 w-3 rounded-full bg-green-500/50" />
            </div>
            <Badge variant="outline" className="border-white/20 text-white/60 bg-white/5 font-code text-[10px] uppercase">actions.ts</Badge>
            <div className="w-12" />
          </div>
          <CardContent className="p-0 flex-1 flex flex-col">
            <textarea
              className="flex-1 bg-transparent text-white p-8 font-code text-sm outline-none resize-none selection:bg-primary/30"
              placeholder="// Implement your real-time dashboard logic here..."
              spellCheck={false}
              defaultValue={`export async function trackDonation(formData: FormData) {\n  'use server';\n  // 1. Get data\n  // 2. Revalidate\n}`}
            />
            <div className="h-48 bg-black/40 border-t border-white/5 p-6 font-code text-xs text-white/50">
              <div className="flex items-center gap-2 text-primary font-bold mb-4 uppercase tracking-tighter">
                <Terminal className="h-4 w-4" /> Live Runtime Console
              </div>
              <p className="mb-1">{">"} Server process started...</p>
              <p className="mb-1">{">"} Watching for changes in Module 4...</p>
              {isCompleted && <p className="text-green-400 mt-2">✓ Success: Server Action validated successfully.</p>}
            </div>
          </CardContent>
          <div className="p-6 bg-[#252526] border-t border-white/5 flex justify-end">
            <Button className="rounded-xl font-bold px-8 h-12 gap-2 shadow-lg shadow-black/20" disabled={isCompleted}>
              <Sparkles className="h-4 w-4" /> Run Sandbox Tests
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
