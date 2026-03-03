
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
  BookOpen,
  Maximize,
  Settings,
  Subtitles
} from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

const mockLesson = {
  id: "1",
  title: "Building Real-time Dashboards",
  module: "Module 4: Advanced React Patterns",
  type: "video", // video, document, sandbox
  duration: 20, 
  videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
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
    }
  ],
  quizPools: [
    {
      id: "Alpha Pool",
      questions: [
        { id: "q1", text: "What is the primary benefit of Server Actions?", options: ["Client-only execution", "Zero-JS Form handling", "Faster CSS parsing", "Automatic image compression"], answer: 1 },
        { id: "q2", text: "Which hook provides Optimistic UI updates?", options: ["useEffect", "useMemo", "useOptimistic", "useLayoutEffect"], answer: 2 }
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
  const [activeTab, setActiveTab] = React.useState("instructions")
  
  // Quiz State
  const [currentPoolIndex, setCurrentPoolIndex] = React.useState(0)
  const [quizResult, setQuizResult] = React.useState<any>(null)
  const [selectedAnswers, setSelectedAnswers] = React.useState<Record<string, number>>({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  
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
    toast({ title: "Focus Mode Active", description: "Your session timer has started." })
  }

  const completeStep = (index: number) => {
    setChecklist(prev => prev.map(item => item.id === index ? { ...item, completed: true } : item))
  }

  const handleNextSection = () => {
    completeStep(currentSectionIndex)
    if (!isLastSection) {
      setCurrentSectionIndex(prev => prev + 1)
    } else {
      toast({ title: "Content Finished", description: "Complete lab tasks to unlock the quiz." })
    }
  }

  const handleUnlockQuiz = () => {
    setQuizUnlocked(true)
    setActiveTab("quiz")
    toast({ title: "Quiz Unlocked", description: "Good luck with the assessment!" })
  }

  const handleQuizSubmit = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      let correctCount = 0
      const feedback = currentPool.questions.map(q => {
        const isCorrect = selectedAnswers[q.id] === q.answer
        if (isCorrect) correctCount++
        return { qId: q.id, qText: q.text, userAns: selectedAnswers[q.id], correctAns: q.answer, isCorrect }
      })
      const total = currentPool.questions.length
      const passed = correctCount === total
      setQuizResult({ passed, score: correctCount, total, feedback })
      setIsSubmitting(false)
      if (passed) setIsCompleted(true)
    }, 1200)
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
                Complete all laboratory tasks to unlock the module quiz. A perfect score is required to unlock the next session.
              </p>
              <Button onClick={handleStart} className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20">
                <Play className="h-5 w-5 mr-2 fill-current" /> Initialize Session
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
            "flex items-center gap-2 font-code font-bold text-base sm:text-lg px-4 py-2 rounded-xl border transition-colors",
            timeLeft < 300 ? 'text-destructive bg-destructive/5 animate-pulse' : 'text-primary bg-primary/5'
          )}>
            <Clock className="h-5 w-5" /> {formatTime(timeLeft)}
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
              toast({ title: "Access Denied", description: "Complete the tasks to unlock the quiz.", variant: "destructive" })
              return
            }
            setActiveTab(val)
          }} className="flex-1 flex flex-col min-h-0">
            <div className="px-6 pt-6 shrink-0 bg-white z-10">
              <TabsList className="bg-slate-100 p-1 rounded-xl h-12 w-full sm:w-auto">
                <TabsTrigger value="instructions" className="flex-1 sm:flex-none rounded-lg px-8 text-sm gap-2">
                  <BookOpen className="h-3 w-3" /> Study Material
                </TabsTrigger>
                <TabsTrigger value="quiz" disabled={!quizUnlocked} className="flex-1 sm:flex-none rounded-lg px-8 text-sm gap-2">
                  {!quizUnlocked ? <Lock className="h-3 w-3" /> : <HelpCircle className="h-3 w-3" />} Module Quiz
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar relative">
              <TabsContent value="instructions" className="p-0 space-y-0 mt-0 pb-24 h-full">
                {mockLesson.type === 'video' && mockLesson.videoUrl && (
                  <div className="w-full bg-black aspect-video relative group">
                    <video 
                      className="w-full h-full object-contain" 
                      controls 
                      src={mockLesson.videoUrl}
                    >
                      <track kind="captions" srcLang="en" label="English" />
                    </video>
                    {/* Overlay simulation for custom controls if needed */}
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full bg-white/20 backdrop-blur-md text-white border-none"><Subtitles className="h-4 w-4" /></Button>
                      <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full bg-white/20 backdrop-blur-md text-white border-none"><Settings className="h-4 w-4" /></Button>
                      <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full bg-white/20 backdrop-blur-md text-white border-none"><Maximize className="h-4 w-4" /></Button>
                    </div>
                  </div>
                )}
                
                <div className="p-6 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between">
                    <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase tracking-widest">
                      Section {currentSectionIndex + 1} of {mockLesson.sections.length}
                    </Badge>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-headline font-bold">{currentSection.title}</h3>
                  <p className="text-base text-muted-foreground leading-relaxed">{currentSection.content}</p>
                  
                  <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-300">
                    <h4 className="font-headline font-bold text-primary flex items-center gap-2 mb-4">
                      <Terminal className="h-4 w-4" /> Lab Task
                    </h4>
                    <p className="text-sm font-medium text-slate-700">{currentSection.labTask}</p>
                  </div>

                  <div className="pt-6">
                    {!isLastSection ? (
                      <Button onClick={handleNextSection} className="w-full h-14 rounded-2xl font-bold text-lg gap-2">
                        Complete & Next Section <ArrowRight className="h-5 w-5" />
                      </Button>
                    ) : !quizUnlocked ? (
                      <Button 
                        onClick={handleUnlockQuiz} 
                        disabled={!isChecklistComplete}
                        className={cn("w-full h-14 rounded-2xl font-bold text-lg gap-2 shadow-xl", !isChecklistComplete && "opacity-50")}
                      >
                        {isChecklistComplete ? "Finish Content & Take Quiz" : "Complete Laboratory to Unlock Quiz"}
                      </Button>
                    ) : (
                      <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl text-center">
                        <p className="text-primary font-bold">Module Content Finished. Head to the Quiz tab.</p>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="quiz" className="p-6 sm:p-8 mt-0 pb-20">
                {!quizResult ? (
                  <div className="space-y-8 animate-in slide-in-from-right duration-300">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-headline font-bold">{currentPool.id}</h3>
                    </div>
                    {currentPool.questions.map((q, idx) => (
                      <div key={q.id} className="space-y-4 p-6 bg-slate-50 rounded-2xl border">
                        <p className="font-bold text-base">{idx + 1}. {q.text}</p>
                        <RadioGroup onValueChange={(val) => setSelectedAnswers({ ...selectedAnswers, [q.id]: parseInt(val) })}>
                          {q.options.map((opt, i) => (
                            <div key={i} className="flex items-center space-x-3 p-4 rounded-xl border bg-white cursor-pointer hover:border-primary">
                              <RadioGroupItem value={i.toString()} id={`q${q.id}-${i}`} />
                              <Label htmlFor={`q${q.id}-${i}`} className="flex-1 cursor-pointer">{opt}</Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    ))}
                    <Button onClick={handleQuizSubmit} className="w-full h-14 rounded-2xl font-bold" disabled={isSubmitting || Object.keys(selectedAnswers).length < currentPool.questions.length}>
                      {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify Understanding"}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-8 text-center animate-in zoom-in-95">
                    {quizResult.passed ? (
                      <div className="space-y-6">
                         <Trophy className="h-20 w-20 text-primary mx-auto" />
                         <h3 className="text-3xl font-headline font-bold">Proficiency Confirmed!</h3>
                         <p className="text-muted-foreground">Your score: 100%</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <XCircle className="h-20 w-20 text-destructive mx-auto" />
                        <h3 className="text-3xl font-headline font-bold">Review Required</h3>
                        <div className="space-y-4 text-left">
                          {quizResult.feedback.map((f: any, i: number) => (
                            <div key={i} className={cn("p-4 rounded-xl border", f.isCorrect ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200")}>
                              <p className="font-bold">{f.qText}</p>
                              {!f.isCorrect && <p className="text-xs mt-2 text-green-700">Correct Answer: {currentPool.questions[i].options[f.correctAns]}</p>}
                            </div>
                          ))}
                        </div>
                        <Button onClick={() => setQuizResult(null)} className="w-full rounded-2xl">Retry Quiz Pool</Button>
                      </div>
                    )}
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
             <Badge variant="outline" className="border-white/10 text-white/40 font-code text-[10px]">workspace.ts</Badge>
          </div>
          <textarea
            className="flex-1 w-full bg-transparent text-white p-6 sm:p-8 font-code text-sm outline-none resize-none custom-scrollbar-dark"
            spellCheck={false}
            defaultValue={`// Lab environment initialized...\nexport async function runTask() {\n  console.log("Ready for execution");\n}`}
          />
          <div className="p-4 bg-[#252526] border-t border-white/5 flex justify-end">
             <Button onClick={() => {
                completeStep(currentSectionIndex);
                toast({ title: "Lab Executed", description: "Progress recorded." });
             }} className="rounded-xl h-11 px-6 gap-2">
                <Sparkles className="h-4 w-4" /> Execute Lab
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
