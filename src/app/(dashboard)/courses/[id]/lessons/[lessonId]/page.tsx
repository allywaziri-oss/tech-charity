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
  RotateCcw,
  Lock
} from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

const mockLesson = {
  id: "1",
  title: "Building Real-time Dashboards",
  module: "Module 4: Advanced React Patterns",
  duration: 20, 
  description: "Learn to build high-performance, real-time donation trackers using Next.js Server Components and optimistic UI updates. This deep dive covers everything from database invalidation to client-side state transitions.",
  instructions: "1. Define a Server Action for data mutations in actions.ts.\n2. Use useOptimistic hook in your client component to provide instant feedback.\n3. Integrate revalidatePath to keep data fresh across all clients.\n4. Handle loading states with React Suspense.\n5. Implement error boundaries for robust action failure handling.",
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
  
  // Progress Checklist State
  const [checklist, setChecklist] = React.useState([
    { id: 1, text: "Configure Server Action", completed: false },
    { id: 2, text: "Implement useOptimistic", completed: false },
    { id: 3, text: "Test real-time validation", completed: false }
  ])

  const isChecklistComplete = checklist.every(item => item.completed)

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

  const toggleChecklistItem = (id: number) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ))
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
    <div className="flex flex-col h-[calc(100svh-4rem)] lg:h-[calc(100vh-4rem)] relative animate-in fade-in duration-500 overflow-hidden">
      {/* FOCUS OVERLAY */}
      {!isStarted && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 backdrop-blur-xl p-4">
          <Card className="max-w-md w-full border-none shadow-2xl rounded-3xl overflow-hidden scale-in-center">
            <CardHeader className="text-center bg-primary/5 pb-6 lg:pb-8 pt-8 lg:pt-10">
              <div className="h-16 w-16 lg:h-20 lg:w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
                <Zap className="h-8 w-8 lg:h-10 lg:w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl lg:text-3xl font-headline">Ready to Focus?</CardTitle>
              <CardDescription>Estimated Duration: {mockLesson.duration} mins</CardDescription>
            </CardHeader>
            <CardContent className="p-6 lg:p-8 text-center space-y-6">
              <p className="text-sm lg:text-base text-muted-foreground leading-relaxed">
                Dive into the interactive sandbox. Complete your tasks to unlock the module quiz and earn progress.
              </p>
              <Button onClick={handleStart} className="w-full h-12 lg:h-14 rounded-2xl text-base lg:text-lg font-bold shadow-lg shadow-primary/20 group">
                <Play className="h-5 w-5 mr-2 fill-current transition-transform group-hover:scale-110" /> Begin Session
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 lg:p-4 bg-white/50 backdrop-blur-sm rounded-2xl border mb-4 shrink-0 gap-3 z-10">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="rounded-full h-8 w-8 lg:h-10 lg:w-10">
            <Link href="/dashboard"><ArrowLeft className="h-4 w-4 lg:h-5 lg:w-5" /></Link>
          </Button>
          <div className="min-w-0">
            <h1 className="text-sm lg:text-lg font-headline font-bold truncate">{mockLesson.title}</h1>
            <p className="text-[10px] lg:text-xs text-muted-foreground uppercase tracking-widest font-bold truncate">{mockLesson.module}</p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 lg:gap-6">
          <div className={cn(
            "flex items-center gap-2 font-code font-bold text-sm lg:text-lg px-3 lg:px-4 py-1.5 lg:py-2 rounded-xl border transition-colors",
            timeLeft < 300 ? 'text-destructive bg-destructive/5 animate-pulse' : 'text-primary bg-primary/5'
          )}>
            <Clock className="h-4 w-4 lg:h-5 lg:w-5" /> {formatTime(timeLeft)}
          </div>
          <Button 
            className="rounded-xl px-4 lg:px-6 gap-2 text-xs lg:text-sm h-9 lg:h-11 flex-1 sm:flex-none shadow-sm" 
            disabled={!isCompleted}
            asChild={isCompleted}
          >
            {isCompleted ? (
              <Link href={`/courses/1/evaluation`}>Course Evaluation <ArrowRight className="h-4 w-4" /></Link>
            ) : (
              <span>Locked <ArrowRight className="h-4 w-4 opacity-50" /></span>
            )}
          </Button>
        </div>
      </div>

      {/* MAIN VIEWPORT */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 lg:gap-6 min-h-0 overflow-hidden pb-4">
        {/* LEFT PANEL: CONTENT & QUIZ */}
        <Card className="flex-1 flex flex-col border-none shadow-sm rounded-3xl bg-white overflow-hidden min-h-0">
          <Tabs value={activeTab} onValueChange={(val) => {
            if (val === "quiz" && !isChecklistComplete) {
              toast({
                title: "Tasks Incomplete",
                description: "Complete all checklist items before taking the quiz.",
                variant: "destructive"
              })
              return
            }
            setActiveTab(val)
          }} className="flex-1 flex flex-col min-h-0">
            <div className="px-4 lg:px-6 pt-4 lg:pt-6 shrink-0">
              <TabsList className="bg-background/50 p-1 rounded-xl border h-10 lg:h-12 w-full sm:w-fit">
                <TabsTrigger value="instructions" className="flex-1 sm:flex-none rounded-lg px-4 lg:px-8 text-xs lg:text-sm">Instructions</TabsTrigger>
                <TabsTrigger 
                  value="quiz" 
                  disabled={!isChecklistComplete}
                  className="flex-1 sm:flex-none rounded-lg px-4 lg:px-8 text-xs lg:text-sm data-[state=disabled]:opacity-50"
                >
                  {!isChecklistComplete && <Lock className="h-3 w-3 mr-2" />} Module Quiz
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="instructions" className="flex-1 overflow-y-auto mt-0 custom-scrollbar">
              <div className="p-4 lg:p-8 space-y-8">
                <div className="prose prose-sm max-w-none">
                  <h3 className="text-xl lg:text-2xl font-headline font-bold text-foreground">What You'll Learn</h3>
                  <p className="text-base lg:text-lg text-muted-foreground leading-relaxed">{mockLesson.description}</p>
                  <div className="bg-primary/5 p-4 lg:p-6 rounded-2xl border border-primary/10 mt-6">
                    <h4 className="font-headline font-bold text-primary mb-3 text-sm lg:text-base flex items-center gap-2">
                      <Terminal className="h-4 w-4" /> Lab Requirements
                    </h4>
                    <pre className="text-xs lg:text-sm font-code whitespace-pre-wrap text-foreground/80 leading-relaxed">{mockLesson.instructions}</pre>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-headline font-bold text-sm lg:text-base">Progress Checklist</h4>
                    {!isChecklistComplete && <Badge variant="secondary" className="text-[9px] uppercase">Required for Quiz</Badge>}
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {checklist.map((item) => (
                      <div 
                        key={item.id} 
                        onClick={() => toggleChecklistItem(item.id)}
                        className={cn(
                          "flex items-center gap-3 p-3 lg:p-4 rounded-xl border transition-all cursor-pointer select-none",
                          item.completed ? 'bg-primary/5 border-primary/30 shadow-sm' : 'bg-background/50 border-border hover:border-primary/20'
                        )}
                      >
                        <div className={cn(
                          "h-5 w-5 rounded-full border flex items-center justify-center transition-colors",
                          item.completed ? 'bg-primary border-primary text-white' : 'bg-white border-border'
                        )}>
                          {item.completed && <CheckCircle2 className="h-3 w-3" />}
                        </div>
                        <span className={cn("text-xs lg:text-sm font-medium", item.completed ? 'text-primary' : 'text-foreground')}>
                          {item.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="quiz" className="flex-1 overflow-y-auto mt-0 custom-scrollbar">
              <div className="p-4 lg:p-8">
                {!quizResult ? (
                  <div className="space-y-8">
                    <div className="flex items-center gap-3 mb-4 lg:mb-6">
                      <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <HelpCircle className="h-4 w-4 lg:h-5 lg:w-5" />
                      </div>
                      <h3 className="text-lg lg:text-xl font-headline font-bold">Knowledge Check</h3>
                    </div>
                    {initialQuizQuestions.map((q) => (
                      <div key={q.id} className="space-y-4">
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
                      className="w-full h-11 lg:h-12 rounded-xl font-bold mt-4 shadow-lg shadow-primary/10"
                      disabled={isSubmitting || Object.keys(selectedAnswers).length < initialQuizQuestions.length}
                    >
                      {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit for Approval"}
                    </Button>
                  </div>
                ) : quizResult === 'pass' ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 lg:p-8 space-y-6 animate-in zoom-in-95 duration-500">
                    <div className="h-20 w-20 lg:h-24 lg:w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                      <Trophy className="h-10 w-10 lg:h-12 lg:w-12 animate-bounce" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl lg:text-3xl font-headline font-bold text-foreground">Verified!</h3>
                      <p className="text-sm text-muted-foreground max-w-sm">You've mastered these concepts. Return to the dashboard to see your updated progress.</p>
                    </div>
                    <Button variant="outline" className="rounded-xl px-8 h-11 lg:h-12 font-bold gap-2" asChild>
                      <Link href="/dashboard">Back to Dashboard</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 lg:p-8 space-y-6 animate-in shake duration-500">
                    <div className="h-16 w-16 lg:h-20 lg:w-20 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
                      <AlertCircle className="h-8 w-8 lg:h-10 lg:w-10" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl lg:text-2xl font-headline font-bold text-foreground">Review Needed</h3>
                      <p className="text-sm text-muted-foreground max-w-sm">A perfect score is required for module completion. Re-read the instructions and try again.</p>
                    </div>
                    <Button onClick={handleRetryQuiz} className="rounded-xl px-8 h-11 lg:h-12 font-bold gap-2">
                      <RotateCcw className="h-4 w-4" /> Try Again
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        {/* RIGHT PANEL: INTERACTIVE SANDBOX */}
        <Card className="flex-1 flex flex-col border-none shadow-sm rounded-3xl bg-[#1e1e1e] overflow-hidden min-h-0 relative">
          <div className="flex items-center justify-between px-4 lg:px-6 py-3 lg:py-4 bg-[#252526] border-b border-white/5 shrink-0 z-10">
            <div className="flex gap-1.5">
              <div className="h-2 w-2 lg:h-3 lg:w-3 rounded-full bg-red-500/50" />
              <div className="h-2 w-2 lg:h-3 lg:w-3 rounded-full bg-yellow-500/50" />
              <div className="h-2 w-2 lg:h-3 lg:w-3 rounded-full bg-green-500/50" />
            </div>
            <Badge variant="outline" className="border-white/20 text-white/60 bg-white/5 font-code text-[8px] lg:text-[10px] uppercase">actions.ts</Badge>
            <div className="w-8 lg:w-12" />
          </div>
          
          <div className="flex-1 flex flex-col min-h-0">
            {/* EDITOR AREA */}
            <div className="flex-1 overflow-hidden relative">
              <textarea
                className="absolute inset-0 w-full h-full bg-transparent text-white p-4 lg:p-8 font-code text-xs lg:text-sm outline-none resize-none selection:bg-primary/30 custom-scrollbar-dark"
                placeholder="// Implement your logic here..."
                spellCheck={false}
                defaultValue={`export async function trackDonation(formData: FormData) {\n  'use server';\n  // Write code here...\n  const amount = formData.get('amount');\n  console.log(\`Donation of \${amount} received!\`);\n}`}
              />
            </div>

            {/* CONSOLE AREA */}
            <div className="h-32 lg:h-48 bg-black/40 border-t border-white/5 p-4 lg:p-6 font-code text-[10px] lg:text-xs text-white/50 overflow-y-auto shrink-0 custom-scrollbar-dark">
              <div className="flex items-center gap-2 text-primary font-bold mb-2 lg:mb-4 uppercase tracking-tighter">
                <Terminal className="h-3 w-3 lg:h-4 lg:w-4" /> Live Runtime
              </div>
              <p className="mb-0.5 animate-in fade-in slide-in-from-left duration-300">{"[system]"} Focus mode enabled...</p>
              <p className="mb-0.5 animate-in fade-in slide-in-from-left duration-500">{"[system]"} Watching actions.ts for changes...</p>
              {isCompleted && (
                <p className="text-green-400 mt-2 font-bold flex items-center gap-2 animate-in zoom-in duration-700">
                  <Sparkles className="h-3 w-3" /> ✓ SUCCESS: Server Action validated with optimistic feedback.
                </p>
              )}
            </div>
          </div>

          {/* SANDBOX CONTROLS */}
          <div className="p-3 lg:p-6 bg-[#252526] border-t border-white/5 flex justify-end shrink-0 z-10">
            <Button 
              className="rounded-xl font-bold px-6 lg:px-10 h-10 lg:h-12 gap-2 shadow-lg shadow-black/20 text-xs lg:text-sm transition-all hover:scale-105 active:scale-95" 
              disabled={isCompleted}
            >
              <Sparkles className="h-4 w-4" /> Run Environment
            </Button>
          </div>
        </Card>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar-dark::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar-dark::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar-dark::-webkit-scrollbar-thumb {
          background: #333;
          border-radius: 10px;
        }
      `}</style>
    </div>
  )
}
