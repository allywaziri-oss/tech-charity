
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
  AlertCircle,
  RotateCcw,
  Lock,
  Check,
  XCircle,
  Info,
  BookOpen
} from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

const mockLesson = {
  id: "1",
  title: "Building Real-time Dashboards",
  module: "Module 4: Advanced React Patterns",
  duration: 20, 
  sections: [
    {
      id: "sec1",
      title: "Architecture & Data Flow",
      content: "Learn to build high-performance, real-time donation trackers using Next.js Server Components and optimistic UI updates. This deep dive covers everything from database invalidation to client-side state transitions.",
      labTask: "Review the system architecture and initialize the environment."
    },
    {
      id: "sec2",
      title: "Implementing Server Actions",
      content: "Define a Server Action for data mutations in actions.ts. Server Actions are a core part of Next.js 15, allowing for seamless data mutations without manual API endpoint creation.",
      labTask: "Configure the Server Action logic in the editor."
    },
    {
      id: "sec3",
      title: "Optimistic UI Updates",
      content: "Use the useOptimistic hook in your client component to provide instant feedback. This ensures a snappy experience even over slow network connections.",
      labTask: "Implement the useOptimistic hook and validate state updates."
    }
  ],
  quizPools: [
    {
      id: "Alpha Pool",
      questions: [
        { id: "q1", text: "What is the primary benefit of Server Actions?", options: ["Client-only execution", "Zero-JS Form handling", "Faster CSS parsing", "Automatic image compression"], answer: 1 },
        { id: "q2", text: "Which hook provides Optimistic UI updates?", options: ["useEffect", "useMemo", "useOptimistic", "useLayoutEffect"], answer: 2 }
      ]
    },
    {
      id: "Beta Pool",
      questions: [
        { id: "q3", text: "Next.js 15 leverages which feature for caching?", options: ["Manual Redis configuration", "Dynamic IO", "No internal caching", "Browser LocalStorage"], answer: 1 },
        { id: "q4", text: "React Suspense is primarily used for what in this context?", options: ["CSS Styling", "Managing Data Loading states", "Client-side Routing", "Compiling TypeScript"], answer: 1 }
      ]
    }
  ]
}

export default function LessonViewer() {
  const [mounted, setMounted] = React.useState(false)
  const [isStarted, setIsStarted] = React.useState(false)
  const [timeLeft, setTimeLeft] = React.useState(mockLesson.duration * 60)
  const [isCompleted, setIsCompleted] = React.useState(false)
  const [currentSectionIndex, setCurrentSectionIndex] = React.useState(0)
  const [quizUnlocked, setQuizUnlocked] = React.useState(false)
  
  // Quiz State
  const [currentPoolIndex, setCurrentPoolIndex] = React.useState(0)
  const [quizResult, setQuizResult] = React.useState<{ 
    passed: boolean, 
    score: number, 
    total: number,
    feedback: { qId: string, qText: string, userAns: number, correctAns: number, isCorrect: boolean }[]
  } | null>(null)
  const [selectedAnswers, setSelectedAnswers] = React.useState<Record<string, number>>({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState("instructions")
  
  // Progress Checklist
  const [checklist, setChecklist] = React.useState(
    mockLesson.sections.map((sec, idx) => ({ id: idx, text: sec.labTask, completed: false }))
  )

  const isChecklistComplete = checklist.every(item => item.completed)
  const currentPool = mockLesson.quizPools[currentPoolIndex % mockLesson.quizPools.length]
  const poolsRemaining = mockLesson.quizPools.length - (currentPoolIndex + 1)
  const currentSection = mockLesson.sections[currentSectionIndex]
  const isLastSection = currentSectionIndex === mockLesson.sections.length - 1

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    if (!isStarted || timeLeft <= 0 || isCompleted) return
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000)
    return () => clearInterval(timer)
  }, [isStarted, timeLeft, isCompleted])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleStart = () => {
    setIsStarted(true)
    toast({ title: "Focus Mode Active", description: "Your timer has started. Follow the steps to unlock the quiz." })
  }

  const completeStep = (index: number) => {
    setChecklist(prev => prev.map(item => 
      item.id === index ? { ...item, completed: true } : item
    ))
  }

  const handleNextSection = () => {
    completeStep(currentSectionIndex)
    if (!isLastSection) {
      setCurrentSectionIndex(prev => prev + 1)
      toast({ title: "Step Complete", description: "Moving to the next lesson phase." })
    } else {
      toast({ title: "Content Finished", description: "Complete any remaining lab tasks to unlock the quiz." })
    }
  }

  const handleExecuteLab = () => {
    completeStep(currentSectionIndex)
    toast({ title: "Lab Executed", description: "Task progress recorded in the workspace." })
  }

  const handleUnlockQuiz = () => {
    setQuizUnlocked(true)
    setActiveTab("quiz")
    toast({ title: "Quiz Unlocked", description: "You are now ready for the module assessment." })
  }

  const handleQuizSubmit = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      let correctCount = 0
      const feedback = currentPool.questions.map(q => {
        const isCorrect = selectedAnswers[q.id] === q.answer
        if (isCorrect) correctCount++
        return {
          qId: q.id,
          qText: q.text,
          userAns: selectedAnswers[q.id],
          correctAns: q.answer,
          isCorrect
        }
      })
      
      const total = currentPool.questions.length
      const passed = correctCount === total
      
      setQuizResult({ passed, score: correctCount, total, feedback })
      setIsSubmitting(false)
      
      if (passed) {
        setIsCompleted(true)
        toast({ title: "Module Passed!", description: "Knowledge verified with 100% accuracy." })
      } else {
        toast({ 
          title: "Assessment Failed", 
          description: poolsRemaining > 0 ? `Attempts left: ${poolsRemaining}. Try reviewing the correct answers below.` : "Final attempt failed.",
          variant: "destructive"
        })
      }
    }, 1200)
  }

  const handleRetryWithNewPool = () => {
    setCurrentPoolIndex(prev => prev + 1)
    setQuizResult(null)
    setSelectedAnswers({})
  }

  const handleFullReset = () => {
    setIsStarted(false)
    setChecklist(prev => prev.map(i => ({ ...i, completed: false })))
    setQuizResult(null)
    setSelectedAnswers({})
    setActiveTab("instructions")
    setTimeLeft(mockLesson.duration * 60)
    setCurrentPoolIndex(0)
    setCurrentSectionIndex(0)
    setQuizUnlocked(false)
  }

  if (!mounted) return null

  return (
    <div className="flex flex-col h-[calc(100svh-4rem)] lg:h-[calc(100vh-4rem)] overflow-hidden animate-in fade-in duration-500 bg-background">
      {!isStarted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-xl p-4">
          <Card className="max-w-md w-full border-none shadow-2xl rounded-3xl overflow-hidden">
            <CardHeader className="text-center bg-primary/5 p-10">
              <Zap className="h-16 w-16 text-primary mx-auto mb-6 animate-pulse" />
              <CardTitle className="text-3xl font-headline">Deep Learning Session</CardTitle>
              <CardDescription>Estimated Time: {mockLesson.duration} Minutes</CardDescription>
            </CardHeader>
            <CardContent className="p-10 text-center space-y-6">
              <p className="text-muted-foreground leading-relaxed">
                Complete laboratory tasks sequentially to unlock the module quiz. A perfect score is required to unlock the next session. You have {mockLesson.quizPools.length} attempts.
              </p>
              <Button onClick={handleStart} className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20">
                <Play className="h-5 w-5 mr-2 fill-current" /> Initialize Environment
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <header className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/80 backdrop-blur-md border-b shrink-0 gap-4 z-10">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="rounded-full h-10 w-10">
            <Link href="/dashboard"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-headline font-bold leading-tight truncate">{mockLesson.title}</h1>
            <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold mt-1">{mockLesson.module}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className={cn(
            "flex items-center gap-2 font-code font-bold text-base sm:text-lg px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border transition-colors",
            timeLeft < 300 ? 'text-destructive bg-destructive/5 animate-pulse' : 'text-primary bg-primary/5'
          )}>
            <Clock className="h-4 w-4 sm:h-5 sm:w-5" /> {formatTime(timeLeft)}
          </div>
          <Button 
            className="rounded-xl px-4 sm:px-8 h-10 sm:h-11 font-bold shadow-sm" 
            disabled={!isCompleted}
            asChild={isCompleted}
          >
            {isCompleted ? (
              <Link href={`/courses/1/evaluation`}>Next Module <ArrowRight className="h-4 w-4 ml-2" /></Link>
            ) : (
              <span className="flex items-center gap-2"><Lock className="h-3 w-3" /> Locked</span>
            )}
          </Button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Study Pane */}
        <div className="flex-1 flex flex-col border-r bg-white min-h-0 relative overflow-hidden">
          <Tabs value={activeTab} onValueChange={(val) => {
            if (val === "quiz" && !quizUnlocked) {
              toast({ title: "Access Denied", description: "Complete the lesson flow and lab tasks to unlock the quiz.", variant: "destructive" })
              return
            }
            setActiveTab(val)
          }} className="flex-1 flex flex-col min-h-0">
            <div className="px-6 pt-6 shrink-0 bg-white z-10">
              <TabsList className="bg-slate-100 p-1 rounded-xl h-12 w-full sm:w-auto">
                <TabsTrigger value="instructions" className="flex-1 sm:flex-none rounded-lg px-8 text-sm gap-2">
                  <BookOpen className="h-3 w-3" /> Study Material
                </TabsTrigger>
                <TabsTrigger 
                  value="quiz" 
                  disabled={!quizUnlocked}
                  className="flex-1 sm:flex-none rounded-lg px-8 text-sm gap-2"
                >
                  {!quizUnlocked ? <Lock className="h-3 w-3" /> : <HelpCircle className="h-3 w-3" />} Module Quiz
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar relative">
              <TabsContent value="instructions" className="p-6 sm:p-8 space-y-8 mt-0 pb-24">
                <div className="space-y-6 animate-in slide-in-from-left duration-300">
                  <div className="flex items-center justify-between">
                    <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase tracking-widest">
                      Section {currentSectionIndex + 1} of {mockLesson.sections.length}
                    </Badge>
                    <div className="flex gap-1">
                      {mockLesson.sections.map((_, i) => (
                        <div key={i} className={cn(
                          "h-1 w-8 rounded-full transition-all",
                          i <= currentSectionIndex ? "bg-primary" : "bg-slate-200"
                        )} />
                      ))}
                    </div>
                  </div>
                  <h3 className="text-xl sm:text-3xl font-headline font-bold">{currentSection.title}</h3>
                  <p className="text-base sm:text-xl text-muted-foreground leading-relaxed">{currentSection.content}</p>
                  
                  <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-300">
                    <h4 className="font-headline font-bold text-primary flex items-center gap-2 mb-4">
                      <Terminal className="h-4 w-4" /> Lab Task
                    </h4>
                    <p className="text-sm sm:text-base font-medium text-slate-700">{currentSection.labTask}</p>
                  </div>
                </div>

                <div className="fixed bottom-6 left-6 right-6 lg:relative lg:bottom-0 lg:left-0 lg:right-0 pt-6">
                  {!isLastSection ? (
                    <Button onClick={handleNextSection} className="w-full h-14 rounded-2xl font-bold text-lg gap-2 shadow-xl">
                      Complete & Next Section <ArrowRight className="h-5 w-5" />
                    </Button>
                  ) : !quizUnlocked ? (
                    <Button 
                      onClick={handleUnlockQuiz} 
                      disabled={!isChecklistComplete}
                      className={cn(
                        "w-full h-14 rounded-2xl font-bold text-lg gap-2 shadow-xl transition-all",
                        !isChecklistComplete ? "bg-slate-200 text-slate-500" : "bg-primary text-white"
                      )}
                    >
                      {isChecklistComplete ? (
                        <>Finish Content & Take Quiz <Zap className="h-5 w-5 fill-current" /></>
                      ) : (
                        <>Complete Lab Tasks to Unlock Quiz <Lock className="h-4 w-4" /></>
                      )}
                    </Button>
                  ) : (
                    <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl text-center">
                      <p className="text-primary font-bold">Module Content Finished. Head to the Quiz tab.</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="quiz" className="p-6 sm:p-8 mt-0 pb-20">
                {!quizResult ? (
                  <div className="space-y-8 animate-in slide-in-from-right duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <HelpCircle className="h-8 w-8 text-primary" />
                        <div>
                          <h3 className="text-xl font-headline font-bold">{currentPool.id}</h3>
                          <p className="text-sm text-muted-foreground">Select the correct option for each question.</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="h-10 px-4 rounded-xl border-primary/20 text-primary font-bold">
                        {mockLesson.quizPools.length - currentPoolIndex} Attempts Left
                      </Badge>
                    </div>
                    {currentPool.questions.map((q, idx) => (
                      <div key={q.id} className="space-y-4 p-6 bg-slate-50 rounded-2xl border">
                        <p className="font-bold text-base sm:text-lg">{idx + 1}. {q.text}</p>
                        <RadioGroup 
                          onValueChange={(val) => setSelectedAnswers({ ...selectedAnswers, [q.id]: parseInt(val) })}
                          className="grid grid-cols-1 gap-2"
                        >
                          {q.options.map((opt, i) => (
                            <div key={i} className="flex items-center space-x-3 p-4 rounded-xl border bg-white hover:border-primary/40 transition-all cursor-pointer">
                              <RadioGroupItem value={i.toString()} id={`q${q.id}-${i}`} />
                              <Label htmlFor={`q${q.id}-${i}`} className="flex-1 cursor-pointer font-medium text-sm sm:text-base">{opt}</Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    ))}
                    <Button 
                      onClick={handleQuizSubmit} 
                      className="w-full h-14 rounded-2xl font-bold text-lg shadow-lg shadow-primary/10"
                      disabled={isSubmitting || Object.keys(selectedAnswers).length < currentPool.questions.length}
                    >
                      {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify Understanding"}
                    </Button>
                  </div>
                ) : quizResult.passed ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 sm:p-12 space-y-8 animate-in zoom-in-95 duration-500">
                    <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                      <Trophy className="h-12 w-12 animate-bounce" />
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-2xl sm:text-3xl font-headline font-bold">Proficiency Confirmed!</h3>
                      <p className="text-muted-foreground max-w-sm mx-auto">Score: {quizResult.score}/{quizResult.total}. Your progress has been officially recorded.</p>
                    </div>
                    <Button className="rounded-2xl px-12 h-14 font-bold text-lg shadow-lg" asChild>
                      <Link href="/dashboard">Return to Dashboard</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-8 animate-in shake duration-500">
                    <div className="flex flex-col items-center text-center p-6 bg-destructive/5 rounded-3xl border border-destructive/20 gap-4">
                      <XCircle className="h-12 w-12 text-destructive" />
                      <div>
                        <h3 className="text-xl sm:text-2xl font-headline font-bold text-destructive">Review Required</h3>
                        <p className="text-sm text-muted-foreground mt-1">Score: {quizResult.score}/{quizResult.total}. 100% accuracy is required.</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-bold flex items-center gap-2"><Info className="h-4 w-4" /> Question Review</h4>
                      {quizResult.feedback.map((item, idx) => (
                        <div key={item.qId} className={cn(
                          "p-5 rounded-2xl border flex flex-col gap-3",
                          item.isCorrect ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
                        )}>
                          <p className="text-sm font-bold">{idx + 1}. {item.qText}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div className="space-y-1">
                              <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Your Answer</p>
                              <p className={cn("font-medium", item.isCorrect ? "text-green-700" : "text-red-700")}>
                                {mockLesson.quizPools[currentPoolIndex].questions.find(q => q.id === item.qId)?.options[item.userAns]}
                              </p>
                            </div>
                            {!item.isCorrect && (
                              <div className="space-y-1">
                                <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Correct Answer</p>
                                <p className="font-medium text-green-700">
                                  {mockLesson.quizPools[currentPoolIndex].questions.find(q => q.id === item.qId)?.options[item.correctAns]}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col w-full gap-3">
                      {poolsRemaining > 0 ? (
                        <Button onClick={handleRetryWithNewPool} className="h-14 rounded-2xl font-bold text-lg gap-2">
                          <RotateCcw className="h-5 w-5" /> Retake with New Pool ({poolsRemaining} left)
                        </Button>
                      ) : (
                        <div className="space-y-4">
                          <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl flex gap-3 items-center">
                            <AlertCircle className="h-5 w-5 text-orange-600 shrink-0" />
                            <p className="text-xs text-orange-800">You have exhausted all quiz pools. You must reset the module session to try again.</p>
                          </div>
                          <Button onClick={handleFullReset} variant="destructive" className="w-full h-14 rounded-2xl font-bold text-lg">
                            Reset Module Session
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Sandbox Pane */}
        <div className="flex-1 flex flex-col bg-[#1e1e1e] min-h-0 relative">
          <div className="flex items-center justify-between px-6 py-4 bg-[#252526] border-b border-white/5 shrink-0">
            <div className="flex gap-2">
              <div className="h-3 w-3 rounded-full bg-red-500/30" />
              <div className="h-3 w-3 rounded-full bg-yellow-500/30" />
              <div className="h-3 w-3 rounded-full bg-green-500/30" />
            </div>
            <Badge variant="outline" className="border-white/10 text-white/40 font-code text-[10px]">main.ts</Badge>
          </div>
          
          <div className="flex-1 flex flex-col min-h-0 relative">
            <textarea
              className="flex-1 w-full bg-transparent text-white p-6 sm:p-8 font-code text-xs sm:text-sm outline-none resize-none selection:bg-primary/30 custom-scrollbar-dark"
              spellCheck={false}
              defaultValue={`// Write your interactive dashboard logic here\nexport async function trackImpact(data: any) {\n  'use server';\n  console.log('System initialized...');\n  // TODO: Implement real-time validation\n}`}
            />

            <div className="h-40 sm:h-48 bg-black/50 border-t border-white/5 p-6 font-code text-[10px] sm:text-xs text-white/50 overflow-y-auto shrink-0 custom-scrollbar-dark">
              <div className="flex items-center gap-2 text-primary font-bold mb-4 uppercase tracking-widest text-[9px] sm:text-[10px]">
                <Terminal className="h-3 w-3 sm:h-4 sm:w-4" /> Runtime Console
              </div>
              <p className="opacity-40">{"[system]"} Workspace isolated...</p>
              <p className="opacity-40">{"[system]"} Monitoring for state mutations...</p>
              {isChecklistComplete && (
                <p className="text-green-400 mt-2 font-bold animate-in zoom-in duration-500">
                  <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 inline mr-2" /> Lab requirement met.
                </p>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-6 bg-[#252526] border-t border-white/5 flex justify-end shrink-0">
            <Button onClick={handleExecuteLab} className="rounded-xl font-bold px-6 sm:px-10 h-10 sm:h-12 gap-2 shadow-2xl transition-all hover:scale-105 active:scale-95">
              <Sparkles className="h-3 w-3 sm:h-4 sm:w-4" /> Execute Lab
            </Button>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar-dark::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-dark::-webkit-scrollbar-thumb { background: #333; border-radius: 10px; }
      `}</style>
    </div>
  )
}
