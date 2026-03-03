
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
  MessageSquare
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
  quizPools: [
    {
      id: "qz1",
      questions: [
        { id: "q1", text: "What is the primary benefit of Server Actions?", options: ["Client only", "Zero-JS Form handling", "CSS speed", "Auto-image compression"], answer: 1 },
        { id: "q2", text: "Which hook provides Optimistic UI?", options: ["useEffect", "useMemo", "useOptimistic", "useLayoutEffect"], answer: 2 }
      ]
    },
    {
      id: "qz2",
      questions: [
        { id: "q3", text: "Next.js 15 uses what for caching?", options: ["Manual Redis", "Dynamic IO", "No cache", "LocalStorage"], answer: 1 },
        { id: "q4", text: "React Suspense is used for what?", options: ["Styling", "Data Loading", "Routing", "Compiling"], answer: 1 }
      ]
    }
  ]
}

export default function LessonViewer() {
  const [mounted, setMounted] = React.useState(false)
  const [isStarted, setIsStarted] = React.useState(false)
  const [timeLeft, setTimeLeft] = React.useState(mockLesson.duration * 60)
  const [isCompleted, setIsCompleted] = React.useState(false)
  
  // Quiz State
  const [currentQuizIndex, setCurrentQuizIndex] = React.useState(0)
  const [quizResult, setQuizResult] = React.useState<{ passed: boolean, score: number, total: number } | null>(null)
  const [selectedAnswers, setSelectedAnswers] = React.useState<Record<string, number>>({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState("instructions")
  
  // Progress Checklist
  const [checklist, setChecklist] = React.useState([
    { id: 1, text: "Configure Server Action", completed: false },
    { id: 2, text: "Implement useOptimistic", completed: false },
    { id: 3, text: "Test real-time validation", completed: false }
  ])

  const isChecklistComplete = checklist.every(item => item.completed)
  const currentQuiz = mockLesson.quizPools[currentQuizIndex % mockLesson.quizPools.length]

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
    toast({ title: "Focus Mode Active", description: "Your timer has started." })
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
      currentQuiz.questions.forEach(q => {
        if (selectedAnswers[q.id] === q.answer) correctCount++
      })
      
      const total = currentQuiz.questions.length
      const passed = correctCount === total
      
      setQuizResult({ passed, score: correctCount, total })
      setIsSubmitting(false)
      
      if (passed) {
        setIsCompleted(true)
        toast({ title: "Module Passed!", description: "Curriculum requirements met." })
      } else {
        toast({ 
          title: "Score: " + Math.round((correctCount/total)*100) + "%", 
          description: "Pool reset. Try the next randomized set.",
          variant: "destructive"
        })
      }
    }, 1500)
  }

  const handleRetryQuiz = () => {
    // If they fail, we move to the next quiz pool for a different set of questions
    setCurrentQuizIndex(prev => prev + 1)
    setQuizResult(null)
    setSelectedAnswers({})
  }

  const handleFullReset = () => {
    // Force retake of entire module content
    setIsStarted(false)
    setChecklist(prev => prev.map(i => ({ ...i, completed: false })))
    setQuizResult(null)
    setSelectedAnswers({})
    setActiveTab("instructions")
    setTimeLeft(mockLesson.duration * 60)
  }

  if (!mounted) return null

  return (
    <div className="flex flex-col h-[calc(100svh-4rem)] lg:h-[calc(100vh-4rem)] overflow-hidden animate-in fade-in duration-500">
      {/* START OVERLAY */}
      {!isStarted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-xl p-4">
          <Card className="max-w-md w-full border-none shadow-2xl rounded-3xl overflow-hidden">
            <CardHeader className="text-center bg-primary/5 p-10">
              <Zap className="h-16 w-16 text-primary mx-auto mb-6 animate-pulse" />
              <CardTitle className="text-3xl font-headline">Knowledge Focus</CardTitle>
              <CardDescription>Estimated Completion: {mockLesson.duration} mins</CardDescription>
            </CardHeader>
            <CardContent className="p-10 text-center space-y-6">
              <p className="text-muted-foreground leading-relaxed">
                Complete the laboratory tasks to unlock the module assessment. A perfect score is required to advance.
              </p>
              <Button onClick={handleStart} className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20">
                <Play className="h-5 w-5 mr-2 fill-current" /> Initialize Session
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TOP STATUS BAR */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/80 backdrop-blur-md border-b shrink-0 gap-4 z-10">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="rounded-full h-10 w-10">
            <Link href="/dashboard"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div>
            <h1 className="text-lg font-headline font-bold leading-none">{mockLesson.title}</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-1">{mockLesson.module}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className={cn(
            "flex items-center gap-2 font-code font-bold text-lg px-4 py-2 rounded-xl border transition-colors",
            timeLeft < 300 ? 'text-destructive bg-destructive/5 animate-pulse' : 'text-primary bg-primary/5'
          )}>
            <Clock className="h-5 w-5" /> {formatTime(timeLeft)}
          </div>
          <Button 
            className="rounded-xl px-8 h-11 font-bold shadow-sm" 
            disabled={!isCompleted}
            asChild={isCompleted}
          >
            {isCompleted ? (
              <Link href={`/courses/1/evaluation`}>Complete Module <ArrowRight className="h-4 w-4 ml-2" /></Link>
            ) : (
              <span>Progress Locked</span>
            )}
          </Button>
        </div>
      </header>

      {/* INDEPENDENT SCROLLING PANELS */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* LEFT PANEL: CONTENT & QUIZ */}
        <div className="flex-1 flex flex-col border-r bg-white min-h-0">
          <Tabs value={activeTab} onValueChange={(val) => {
            if (val === "quiz" && !isChecklistComplete) {
              toast({ title: "Tasks Pending", description: "Complete the laboratory checklist first.", variant: "destructive" })
              return
            }
            setActiveTab(val)
          }} className="flex-1 flex flex-col min-h-0">
            <div className="px-6 pt-6 shrink-0">
              <TabsList className="bg-slate-100 p-1 rounded-xl h-12">
                <TabsTrigger value="instructions" className="rounded-lg px-8 text-sm">Study Material</TabsTrigger>
                <TabsTrigger 
                  value="quiz" 
                  disabled={!isChecklistComplete}
                  className="rounded-lg px-8 text-sm gap-2"
                >
                  {!isChecklistComplete && <Lock className="h-3 w-3" />} Module Assessment
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <TabsContent value="instructions" className="p-8 space-y-8 mt-0">
                <div className="space-y-6">
                  <h3 className="text-2xl font-headline font-bold">Curriculum Objectives</h3>
                  <p className="text-lg text-muted-foreground leading-relaxed">{mockLesson.description}</p>
                  
                  <div className="bg-slate-50 p-6 rounded-2xl border border-dashed">
                    <h4 className="font-headline font-bold text-primary flex items-center gap-2 mb-4">
                      <Terminal className="h-4 w-4" /> Lab Requirements
                    </h4>
                    <pre className="text-sm font-code whitespace-pre-wrap leading-relaxed">{mockLesson.instructions}</pre>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-headline font-bold">Progress Checklist</h4>
                  <div className="grid grid-cols-1 gap-3">
                    {checklist.map((item) => (
                      <div 
                        key={item.id} 
                        onClick={() => toggleChecklistItem(item.id)}
                        className={cn(
                          "flex items-center gap-4 p-5 rounded-2xl border transition-all cursor-pointer",
                          item.completed ? 'bg-primary/5 border-primary/30' : 'bg-slate-50 border-transparent hover:border-slate-300'
                        )}
                      >
                        <div className={cn(
                          "h-6 w-6 rounded-full border flex items-center justify-center transition-colors",
                          item.completed ? 'bg-primary border-primary text-white' : 'bg-white border-slate-300'
                        )}>
                          {item.completed && <CheckCircle2 className="h-4 w-4" />}
                        </div>
                        <span className={cn("font-medium", item.completed ? 'text-primary' : 'text-slate-700')}>
                          {item.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="quiz" className="p-8 mt-0">
                {!quizResult ? (
                  <div className="space-y-8 animate-in slide-in-from-right duration-300">
                    <div className="flex items-center gap-3">
                      <HelpCircle className="h-8 w-8 text-primary" />
                      <div>
                        <h3 className="text-xl font-headline font-bold">Assessment Pool: {currentQuiz.id}</h3>
                        <p className="text-sm text-muted-foreground">Select the correct answers to proceed.</p>
                      </div>
                    </div>
                    {currentQuiz.questions.map((q, idx) => (
                      <div key={q.id} className="space-y-4 p-6 bg-slate-50 rounded-2xl">
                        <p className="font-bold text-lg">{idx + 1}. {q.text}</p>
                        <RadioGroup 
                          onValueChange={(val) => setSelectedAnswers({ ...selectedAnswers, [q.id]: parseInt(val) })}
                          className="grid grid-cols-1 gap-2"
                        >
                          {q.options.map((opt, i) => (
                            <div key={i} className="flex items-center space-x-3 p-4 rounded-xl border bg-white hover:border-primary/40 transition-all cursor-pointer">
                              <RadioGroupItem value={i.toString()} id={`q${q.id}-${i}`} />
                              <Label htmlFor={`q${q.id}-${i}`} className="flex-1 cursor-pointer font-medium">{opt}</Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    ))}
                    <Button 
                      onClick={handleQuizSubmit} 
                      className="w-full h-14 rounded-2xl font-bold text-lg shadow-lg shadow-primary/10"
                      disabled={isSubmitting || Object.keys(selectedAnswers).length < currentQuiz.questions.length}
                    >
                      {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify Understanding"}
                    </Button>
                  </div>
                ) : quizResult.passed ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-8 animate-in zoom-in-95 duration-500">
                    <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                      <Trophy className="h-12 w-12 animate-bounce" />
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-3xl font-headline font-bold">Verified!</h3>
                      <p className="text-muted-foreground max-w-sm">Score: {quizResult.score}/{quizResult.total}. Your proficiency in this module has been officially recorded.</p>
                    </div>
                    <Button className="rounded-2xl px-12 h-14 font-bold text-lg shadow-lg" asChild>
                      <Link href="/dashboard">Back to Dashboard</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-8 animate-in shake duration-500">
                    <div className="h-20 w-20 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
                      <AlertCircle className="h-10 w-10" />
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-2xl font-headline font-bold">Review Required</h3>
                      <p className="text-muted-foreground max-w-sm">Score: {quizResult.score}/{quizResult.total}. A perfect score is mandatory. Try the next randomized set.</p>
                    </div>
                    <div className="flex flex-col w-full gap-3">
                      <Button onClick={handleRetryQuiz} className="h-14 rounded-2xl font-bold text-lg gap-2">
                        <RotateCcw className="h-5 w-5" /> Retake Different Pool
                      </Button>
                      <Button variant="ghost" onClick={handleFullReset} className="text-muted-foreground">
                        Reset Module Progress
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Tabs>
        </div>

        {/* RIGHT PANEL: INTERACTIVE SANDBOX */}
        <div className="flex-1 flex flex-col bg-[#1e1e1e] min-h-0">
          <div className="flex items-center justify-between px-6 py-4 bg-[#252526] border-b border-white/5 shrink-0">
            <div className="flex gap-2">
              <div className="h-3 w-3 rounded-full bg-red-500/30" />
              <div className="h-3 w-3 rounded-full bg-yellow-500/30" />
              <div className="h-3 w-3 rounded-full bg-green-500/30" />
            </div>
            <Badge variant="outline" className="border-white/10 text-white/40 font-code text-[10px]">actions.ts</Badge>
          </div>
          
          <div className="flex-1 flex flex-col min-h-0 relative">
            <textarea
              className="flex-1 w-full bg-transparent text-white p-8 font-code text-sm outline-none resize-none selection:bg-primary/30 custom-scrollbar-dark"
              spellCheck={false}
              defaultValue={`export async function trackDonation(formData: FormData) {\n  'use server';\n  // Write logic here...\n  const amount = formData.get('amount');\n  console.log(\`Received: \${amount}\`);\n}`}
            />

            {/* CONSOLE AREA - INDEPENDENTLY FIXED BOTTOM */}
            <div className="h-48 bg-black/50 border-t border-white/5 p-6 font-code text-xs text-white/50 overflow-y-auto shrink-0 custom-scrollbar-dark">
              <div className="flex items-center gap-2 text-primary font-bold mb-4 uppercase tracking-widest text-[10px]">
                <Terminal className="h-4 w-4" /> Runtime Logs
              </div>
              <p className="opacity-40">{"[system]"} Secure focus environment activated...</p>
              <p className="opacity-40">{"[system]"} Hot reloading actions.ts...</p>
              {isCompleted && (
                <p className="text-green-400 mt-2 font-bold animate-in zoom-in duration-500">
                  <Sparkles className="h-4 w-4 inline mr-2" /> SUCCESS: Module assessment passed.
                </p>
              )}
            </div>
          </div>

          <div className="p-6 bg-[#252526] border-t border-white/5 flex justify-end shrink-0">
            <Button className="rounded-xl font-bold px-10 h-12 gap-2 shadow-2xl transition-all hover:scale-105 active:scale-95">
              <Sparkles className="h-4 w-4" /> Execute Environment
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
