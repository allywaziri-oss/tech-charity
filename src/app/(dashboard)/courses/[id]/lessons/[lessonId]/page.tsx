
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
  Subtitles,
  FileText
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
  content: "Learn to build high-performance, real-time donation trackers using Next.js Server Components and optimistic UI updates. This deep dive covers everything from database invalidation to client-side state transitions. It explores the nuances of caching and how to handle concurrent mutations without compromising the user experience.",
  labTask: "Review the system architecture and initialize the environment.",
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
        { id: "q3", text: "What is React Server Components (RSC) primarily for?", options: ["Client-side interactivity", "Server-side rendering only", "Reducing client-side JS bundle", "Managing global state"], answer: 2 }
      ]
    }
  ]
}

export default function LessonViewer() {
  const [mounted, setMounted] = React.useState(false)
  const [isStarted, setIsStarted] = React.useState(false)
  const [timeLeft, setTimeLeft] = React.useState(mockLesson.duration * 60)
  const [isCompleted, setIsCompleted] = React.useState(false)
  const [quizUnlocked, setQuizUnlocked] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState("instructions")
  
  // Quiz State
  const [attemptsUsed, setAttemptsUsed] = React.useState(0)
  const [quizResult, setQuizResult] = React.useState<any>(null)
  const [selectedAnswers, setSelectedAnswers] = React.useState<Record<string, number>>({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  
  // Progress Logic
  const [labCompleted, setLabCompleted] = React.useState(false)

  // Current pool depends on the attempt number
  const currentPoolIndex = attemptsUsed % mockLesson.quizPools.length
  const currentPool = mockLesson.quizPools[currentPoolIndex]
  const maxAttempts = mockLesson.quizPools.length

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
    toast({ title: "Session Initialized", description: "Learning environment is now active." })
  }

  const handleUnlockQuiz = () => {
    setQuizUnlocked(true)
    setActiveTab("quiz")
    toast({ title: "Assessment Unlocked", description: "Good luck with your verification!" })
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
      
      if (passed) {
        setIsCompleted(true)
      } else {
        setAttemptsUsed(prev => prev + 1)
      }
    }, 1200)
  }

  const handleRetry = () => {
    setQuizResult(null)
    setSelectedAnswers({})
  }

  if (!mounted) return null

  return (
    <div className="flex flex-col h-[calc(100svh-4rem)] lg:h-[calc(100vh-4rem)] overflow-hidden animate-in fade-in duration-500 bg-background">
      {!isStarted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-xl p-4">
          <Card className="max-w-md w-full border-none shadow-2xl rounded-3xl overflow-hidden">
            <CardHeader className="text-center bg-primary/5 p-10">
              <Zap className="h-16 w-16 text-primary mx-auto mb-6 animate-pulse" />
              <CardTitle className="text-3xl font-headline text-slate-900">Deep Focus Session</CardTitle>
              <CardDescription>Estimated Time: {mockLesson.duration} Minutes</CardDescription>
            </CardHeader>
            <CardContent className="p-10 text-center space-y-6">
              <p className="text-muted-foreground leading-relaxed">
                Complete the following module material to unlock your proficiency assessment.
              </p>
              <Button onClick={handleStart} className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20">
                <Play className="h-5 w-5 mr-2 fill-current" /> Begin Lesson
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <header className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/80 backdrop-blur-md border-b shrink-0 gap-4 z-50">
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
              <Link href={`/courses/1/evaluation`}>Continue <ArrowRight className="h-4 w-4 ml-2" /></Link>
            ) : (
              <span className="flex items-center gap-2"><Lock className="h-3 w-3" /> Locked</span>
            )}
          </Button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        <div className={cn(
          "flex flex-col border-r bg-white min-h-0 relative overflow-hidden transition-all duration-500",
          mockLesson.type === 'sandbox' ? "flex-1" : "w-full"
        )}>
          <Tabs value={activeTab} onValueChange={(val) => {
            if (val === "quiz" && !quizUnlocked) {
              toast({ title: "Access Denied", description: "Complete the content to unlock assessment.", variant: "destructive" })
              return
            }
            setActiveTab(val)
          }} className="flex-1 flex flex-col min-h-0">
            <div className="px-6 pt-6 shrink-0 bg-white z-40">
              <TabsList className="bg-slate-100 p-1 rounded-xl h-12 w-full sm:w-auto">
                <TabsTrigger value="instructions" className="flex-1 sm:flex-none rounded-lg px-8 text-sm gap-2">
                  <BookOpen className="h-3 w-3" /> Material
                </TabsTrigger>
                <TabsTrigger value="quiz" disabled={!quizUnlocked} className="flex-1 sm:flex-none rounded-lg px-8 text-sm gap-2">
                  {!quizUnlocked ? <Lock className="h-3 w-3" /> : <HelpCircle className="h-3 w-3" />} Proficiency Quiz
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar relative">
              <TabsContent value="instructions" className="p-0 space-y-0 mt-0 pb-24 h-full">
                {mockLesson.type === 'video' && (
                  <div className="flex flex-col h-full">
                    {/* Sticky Video Header with z-index to stay on top */}
                    <div className="sticky top-0 z-30 w-full bg-black aspect-video shadow-xl">
                      <video 
                        className="w-full h-full object-contain" 
                        controls 
                        src={mockLesson.videoUrl}
                      >
                        <track kind="captions" srcLang="en" label="English" />
                      </video>
                    </div>
                    {/* Content that scrolls under the sticky video */}
                    <div className="p-8 max-w-4xl mx-auto w-full space-y-8 relative z-10">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase tracking-widest">Video Module</Badge>
                      </div>
                      <h3 className="text-2xl sm:text-4xl font-headline font-bold text-slate-900">{mockLesson.title}</h3>
                      <div className="space-y-6 prose prose-slate prose-lg max-w-none">
                        <p className="text-lg text-slate-600 leading-relaxed font-body">{mockLesson.content}</p>
                        <p className="text-lg text-slate-600 leading-relaxed font-body">This module focuses on the architecture of modern real-time applications. By the end of this session, you will understand how to leverage React 19's newest hooks to build responsive donation tickers that update across all connected clients instantly.</p>
                        <p className="text-lg text-slate-600 leading-relaxed font-body">We will dive into the technical details of handling high-frequency data streams, ensuring that the main thread remains responsive even when processing thousands of updates per minute. This is critical for high-impact social campaigns where real-time engagement is the primary driver of success.</p>
                      </div>
                      <div className="pt-12">
                        <Button onClick={handleUnlockQuiz} className="w-full h-16 rounded-2xl font-bold text-xl gap-2 shadow-2xl shadow-primary/30 hover:scale-[1.01] transition-transform">
                          Mark as Read & Take Assessment <ArrowRight className="h-6 w-6" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {mockLesson.type === 'document' && (
                  <div className="max-w-4xl mx-auto p-8 lg:p-12 space-y-10">
                    <div className="space-y-4">
                      <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase tracking-widest">Document Module</Badge>
                      <h2 className="text-4xl font-headline font-bold text-slate-900">{mockLesson.title}</h2>
                    </div>
                    <div className="prose prose-slate max-w-none text-lg leading-loose text-slate-700 font-body space-y-8">
                      {mockLesson.content.split('\n\n').map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                    <div className="pt-12 border-t">
                       <Button onClick={handleUnlockQuiz} className="w-full h-14 rounded-2xl font-bold text-lg gap-2 shadow-xl shadow-primary/20">
                          Finished Reading? Start Quiz <ArrowRight className="h-5 w-5" />
                        </Button>
                    </div>
                  </div>
                )}

                {mockLesson.type === 'sandbox' && (
                  <div className="p-6 sm:p-8 space-y-8">
                    <div className="flex items-center justify-between">
                      <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase tracking-widest">
                        Lab Environment
                      </Badge>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-headline font-bold">{mockLesson.title}</h3>
                    <p className="text-base text-muted-foreground leading-relaxed">{mockLesson.content}</p>
                    
                    <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-300">
                      <h4 className="font-headline font-bold text-primary flex items-center gap-2 mb-4">
                        <Terminal className="h-4 w-4" /> Lab Task
                      </h4>
                      <p className="text-sm font-medium text-slate-700">{mockLesson.labTask}</p>
                    </div>

                    <div className="pt-6">
                      <Button 
                        onClick={handleUnlockQuiz} 
                        disabled={!labCompleted}
                        className={cn("w-full h-14 rounded-2xl font-bold text-lg gap-2 shadow-xl", !labCompleted && "opacity-50")}
                      >
                        {labCompleted ? "Lab Verified: Take Quiz" : "Complete Workspace Tasks to Continue"}
                      </Button>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="quiz" className="p-6 sm:p-8 mt-0 pb-20 max-w-4xl mx-auto">
                {!quizResult ? (
                  <div className="space-y-8 animate-in slide-in-from-right duration-300">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-headline font-bold text-slate-900">{currentPool.id}</h3>
                        <Badge variant="secondary" className="font-bold text-[10px] tracking-widest uppercase">
                          Attempt {attemptsUsed + 1} of {maxAttempts}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">Answer all questions to demonstrate your proficiency in this unit.</p>
                    </div>
                    {currentPool.questions.map((q, idx) => (
                      <div key={q.id} className="space-y-4 p-8 bg-slate-50/50 rounded-3xl border shadow-sm">
                        <p className="font-bold text-lg text-slate-800">{idx + 1}. {q.text}</p>
                        <RadioGroup onValueChange={(val) => setSelectedAnswers({ ...selectedAnswers, [q.id]: parseInt(val) })}>
                          {q.options.map((opt, i) => (
                            <div key={i} className="flex items-center space-x-3 p-4 rounded-2xl border bg-white cursor-pointer hover:border-primary transition-colors hover:shadow-sm">
                              <RadioGroupItem value={i.toString()} id={`q${q.id}-${i}`} />
                              <Label htmlFor={`q${q.id}-${i}`} className="flex-1 cursor-pointer font-medium text-slate-700">{opt}</Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    ))}
                    <Button onClick={handleQuizSubmit} className="w-full h-16 rounded-2xl font-bold text-lg shadow-xl" disabled={isSubmitting || Object.keys(selectedAnswers).length < currentPool.questions.length}>
                      {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : "Verify Understanding"}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-8 text-center animate-in zoom-in-95">
                    {quizResult.passed ? (
                      <div className="space-y-8">
                         <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                           <Trophy className="h-12 w-12 text-primary" />
                         </div>
                         <div className="space-y-2">
                           <h3 className="text-4xl font-headline font-bold text-slate-900">Proficiency Confirmed!</h3>
                           <p className="text-muted-foreground text-lg">You have successfully mastered the concepts in this module.</p>
                         </div>
                         <Button className="w-full h-14 rounded-2xl font-bold text-lg" asChild>
                           <Link href="/courses/1/evaluation">Complete Evaluation <ArrowRight className="h-5 w-5 ml-2" /></Link>
                         </Button>
                      </div>
                    ) : (
                      <div className="space-y-8">
                        <div className="h-24 w-24 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
                          <XCircle className="h-12 w-12 text-destructive" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-4xl font-headline font-bold text-slate-900">Review Required</h3>
                          <p className="text-muted-foreground">You didn't pass this attempt. Take a moment to review the material.</p>
                        </div>
                        
                        <div className="space-y-4 text-left">
                          {quizResult.feedback.map((f: any, i: number) => (
                            <div key={i} className={cn("p-5 rounded-2xl border", f.isCorrect ? "bg-green-50/50 border-green-100" : "bg-red-50/50 border-red-100")}>
                              <p className="font-bold text-slate-800">{f.qText}</p>
                              {!f.isCorrect && (
                                <p className="text-xs mt-3 font-bold text-green-700 uppercase tracking-widest">
                                  Correct Guidance: {currentPool.questions[i].options[f.correctAns]}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>

                        {attemptsUsed < maxAttempts ? (
                          <div className="space-y-4">
                            <AlertCircle className="h-6 w-6 text-orange-500 mx-auto" />
                            <p className="text-sm font-medium text-orange-700">You have {maxAttempts - attemptsUsed} pool attempt(s) remaining for this module.</p>
                            <Button onClick={handleRetry} className="w-full h-14 rounded-2xl font-bold text-lg">
                              <RotateCcw className="h-5 w-5 mr-2" /> Retry with New Pool
                            </Button>
                          </div>
                        ) : (
                          <div className="p-8 rounded-3xl bg-slate-900 text-white space-y-4">
                            <Lock className="h-10 w-10 text-primary mx-auto" />
                            <h4 className="text-2xl font-headline font-bold">Attempts Exhausted</h4>
                            <p className="text-white/60 text-sm">You've attempted all available pools for this lesson. Please contact your instructor to reset the assessment window.</p>
                            <Button variant="secondary" asChild className="w-full h-12 rounded-xl">
                              <Link href="/dashboard">Return to Dashboard</Link>
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {mockLesson.type === 'sandbox' && (
          <div className="flex-1 flex flex-col bg-[#1e1e1e] min-h-0 relative animate-in slide-in-from-right duration-700">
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
                  setLabCompleted(true);
                  toast({ title: "Verification Success", description: "Module ready for quiz." });
               }} className="rounded-xl h-11 px-6 gap-2">
                  <Sparkles className="h-4 w-4" /> Execute Lab
               </Button>
            </div>
          </div>
        )}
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
