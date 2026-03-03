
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
  FileText,
  ArrowUp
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
  content: "Learn to build high-performance, real-time donation trackers using Next.js Server Components and optimistic UI updates. This deep dive covers everything from database invalidation to client-side state transitions. It explores the nuances of caching and how to handle concurrent mutations without compromising the user experience. It examines the critical architecture required for modern, high-impact social platforms. We prioritize performance and real-time state synchronization to ensure that global audiences experience a unified narrative without delay. By the end of this deep dive, you will have the proficiency to implement optimistic UI patterns and robust server-side caching strategies that keep engagement high during peak campaign windows.",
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
  const [showBackToTop, setShowBackToTop] = React.useState(false)
  
  const contentAreaRef = React.useRef<HTMLDivElement>(null)
  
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

  React.useEffect(() => {
    const handleScroll = () => {
      if (contentAreaRef.current) {
        setShowBackToTop(contentAreaRef.current.scrollTop > 500)
      }
    }
    const area = contentAreaRef.current
    area?.addEventListener('scroll', handleScroll)
    return () => area?.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    contentAreaRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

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
    <div className="flex flex-col h-[calc(100svh-4rem)] lg:h-[calc(100vh-4rem)] overflow-hidden animate-in fade-in duration-500 bg-background relative">
      {!isStarted && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 backdrop-blur-xl p-4">
          <Card className="max-w-md w-full border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
            <CardHeader className="text-center bg-primary/5 p-12">
              <div className="h-20 w-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Zap className="h-10 w-10 text-primary animate-pulse" />
              </div>
              <CardTitle className="text-3xl font-headline font-bold text-slate-900">Deep Focus Unit</CardTitle>
              <CardDescription className="text-sm font-medium">Est. Completion: {mockLesson.duration} Minutes</CardDescription>
            </CardHeader>
            <CardContent className="p-12 text-center space-y-8">
              <p className="text-muted-foreground leading-relaxed font-medium">
                Complete the primary module material to unlock your proficiency assessment and earn unit credit.
              </p>
              <Button onClick={handleStart} className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20">
                <Play className="h-5 w-5 mr-3 fill-current" /> Begin Lesson
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <header className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/80 backdrop-blur-md border-b shrink-0 gap-4 z-[60]">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full h-10 w-10 bg-slate-50">
            <Link href="/dashboard"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-headline font-bold leading-tight truncate">{mockLesson.title}</h1>
            <p className="text-[9px] text-muted-foreground uppercase tracking-[0.2em] font-bold mt-1">{mockLesson.module}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className={cn(
            "flex items-center gap-3 font-code font-bold text-base sm:text-lg px-5 py-2 rounded-xl border-2 transition-all",
            timeLeft < 300 ? 'text-destructive bg-destructive/5 border-destructive/20 animate-pulse' : 'text-primary bg-primary/5 border-primary/10'
          )}>
            <Clock className="h-5 w-5" /> {formatTime(timeLeft)}
          </div>
          <Button 
            className="rounded-xl px-6 sm:px-10 h-11 font-bold shadow-lg shadow-primary/10" 
            disabled={!isCompleted}
            asChild={isCompleted}
          >
            {isCompleted ? (
              <Link href={`/courses/1/evaluation`}>Continue <ArrowRight className="h-4 w-4 ml-2" /></Link>
            ) : (
              <span className="flex items-center gap-2 uppercase tracking-widest text-[10px]"><Lock className="h-3 w-3" /> Locked</span>
            )}
          </Button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden relative">
        <div className={cn(
          "flex flex-col border-r bg-white min-h-0 relative overflow-hidden transition-all duration-500",
          mockLesson.type === 'sandbox' ? "flex-1" : "w-full"
        )}>
          <Tabs value={activeTab} onValueChange={(val) => {
            if (val === "quiz" && !quizUnlocked) {
              toast({ title: "Unit Locked", description: "Complete the instructional material first.", variant: "destructive" })
              return
            }
            setActiveTab(val)
          }} className="flex-1 flex flex-col min-h-0">
            <div className="px-6 pt-6 shrink-0 bg-white z-[55] border-b">
              <TabsList className="bg-slate-100/50 p-1 rounded-2xl h-14 w-full sm:w-auto mb-4">
                <TabsTrigger value="instructions" className="flex-1 sm:flex-none rounded-xl px-10 text-xs font-bold uppercase tracking-widest h-12">
                  <BookOpen className="h-4 w-4 mr-2" /> Material
                </TabsTrigger>
                <TabsTrigger value="quiz" disabled={!quizUnlocked} className="flex-1 sm:flex-none rounded-xl px-10 text-xs font-bold uppercase tracking-widest h-12">
                  {!quizUnlocked ? <Lock className="h-4 w-4 mr-2" /> : <HelpCircle className="h-4 w-4 mr-2" />} Proficiency
                </TabsTrigger>
              </TabsList>
            </div>

            <div 
              ref={contentAreaRef}
              className="flex-1 overflow-y-auto custom-scrollbar relative bg-slate-50/30"
            >
              <TabsContent value="instructions" className="p-0 space-y-0 mt-0 pb-32 h-full">
                {mockLesson.type === 'video' && (
                  <div className="flex flex-col h-full">
                    <div className="sticky top-0 z-[50] w-full bg-black aspect-video shadow-2xl">
                      <video 
                        className="w-full h-full object-contain" 
                        controls 
                        src={mockLesson.videoUrl}
                      >
                        <track kind="captions" srcLang="en" label="English" />
                      </video>
                    </div>
                    <div className="p-8 sm:p-12 lg:p-16 max-w-5xl mx-auto w-full space-y-12 relative z-10 bg-white shadow-sm border-x">
                      <div className="space-y-4">
                        <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-1.5">Instructional Video</Badge>
                        <h3 className="text-3xl sm:text-5xl font-headline font-bold text-slate-900 leading-tight">{mockLesson.title}</h3>
                      </div>
                      <div className="space-y-8 prose prose-slate prose-lg max-w-none font-body text-slate-600 leading-relaxed">
                        <p className="text-xl">{mockLesson.content}</p>
                        <p className="text-xl">This core module examines the critical architecture required for modern, high-impact social platforms. We prioritize performance and real-time state synchronization to ensure that global audiences experience a unified narrative without delay.</p>
                        <p className="text-xl">By the end of this deep dive, you will have the proficiency to implement optimistic UI patterns and robust server-side caching strategies that keep engagement high during peak campaign windows.</p>
                      </div>
                      <div className="pt-16">
                        <Button onClick={handleUnlockQuiz} className="w-full h-20 rounded-[2rem] font-bold text-2xl gap-4 shadow-2xl shadow-primary/30 hover:scale-[1.01] transition-all group">
                          Mark as Mastered & Start Quiz <ArrowRight className="h-8 w-8 group-hover:translate-x-2 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {mockLesson.type === 'document' && (
                  <div className="max-w-4xl mx-auto p-8 lg:p-16 space-y-12 bg-white min-h-full shadow-sm border-x">
                    <div className="space-y-6">
                      <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase tracking-[0.2em] px-4">Research Module</Badge>
                      <h2 className="text-4xl sm:text-6xl font-headline font-bold text-slate-900">{mockLesson.title}</h2>
                    </div>
                    <div className="prose prose-slate max-w-none text-xl leading-loose text-slate-700 font-body space-y-10">
                      {mockLesson.content.split('\n\n').map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                    <div className="pt-16 border-t">
                       <Button onClick={handleUnlockQuiz} className="w-full h-16 rounded-[2rem] font-bold text-xl gap-3 shadow-xl shadow-primary/20">
                          Finalize Review & Unlock Quiz <ArrowRight className="h-6 w-6" />
                        </Button>
                    </div>
                  </div>
                )}

                {mockLesson.type === 'sandbox' && (
                  <div className="p-8 sm:p-12 space-y-12">
                    <div className="flex items-center justify-between">
                      <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase tracking-[0.2em] px-4">
                        Lab Environment 1.0
                      </Badge>
                    </div>
                    <h3 className="text-2xl sm:text-4xl font-headline font-bold text-slate-900 leading-tight">{mockLesson.title}</h3>
                    <p className="text-xl text-slate-600 leading-relaxed font-body">{mockLesson.content}</p>
                    
                    <div className="bg-slate-50 p-8 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                      <h4 className="font-headline font-bold text-primary flex items-center gap-3 text-xl mb-6">
                        <Terminal className="h-6 w-6" /> Lab Specification
                      </h4>
                      <p className="text-lg font-bold text-slate-800 leading-relaxed">{mockLesson.labTask}</p>
                    </div>

                    <div className="pt-12">
                      <Button 
                        onClick={handleUnlockQuiz} 
                        disabled={!labCompleted}
                        className={cn("w-full h-20 rounded-[2.5rem] font-bold text-2xl gap-3 shadow-2xl transition-all", !labCompleted ? "opacity-30 scale-95" : "shadow-primary/20 hover:scale-[1.01]")}
                      >
                        {labCompleted ? "Execution Verified: Take Quiz" : "Complete Technical Tasks to Unlock Assessment"}
                      </Button>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="quiz" className="p-6 sm:p-12 mt-0 pb-32 max-w-4xl mx-auto">
                {!quizResult ? (
                  <div className="space-y-10 animate-in slide-in-from-right duration-500">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-3xl font-headline font-bold text-slate-900">{currentPool.id}</h3>
                        <Badge variant="secondary" className="font-bold text-[10px] tracking-[0.2em] uppercase bg-slate-200 text-slate-600 h-8 px-4">
                          Attempt {attemptsUsed + 1} / {maxAttempts}
                        </Badge>
                      </div>
                      <p className="text-base text-muted-foreground font-medium">Demonstrate professional mastery by correctly answering all core assessment prompts.</p>
                    </div>
                    {currentPool.questions.map((q, idx) => (
                      <div key={q.id} className="space-y-6 p-10 bg-white rounded-[2.5rem] border-2 border-slate-100 shadow-sm">
                        <p className="font-bold text-2xl text-slate-900">{idx + 1}. {q.text}</p>
                        <RadioGroup onValueChange={(val) => setSelectedAnswers({ ...selectedAnswers, [q.id]: parseInt(val) })}>
                          {q.options.map((opt, i) => (
                            <div key={i} className="flex items-center space-x-4 p-5 rounded-2xl border-2 bg-slate-50/30 cursor-pointer hover:border-primary hover:bg-white transition-all hover:shadow-md group">
                              <RadioGroupItem value={i.toString()} id={`q${q.id}-${i}`} className="h-5 w-5" />
                              <Label htmlFor={`q${q.id}-${i}`} className="flex-1 cursor-pointer font-bold text-slate-700 text-lg">{opt}</Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    ))}
                    <Button onClick={handleQuizSubmit} className="w-full h-20 rounded-[2.5rem] font-bold text-2xl shadow-2xl shadow-primary/20" disabled={isSubmitting || Object.keys(selectedAnswers).length < currentPool.questions.length}>
                      {isSubmitting ? <Loader2 className="h-8 w-8 animate-spin" /> : "Verify Professional Understanding"}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-10 text-center animate-in zoom-in-95 duration-500 max-w-2xl mx-auto">
                    {quizResult.passed ? (
                      <div className="space-y-10">
                         <div className="h-32 w-32 rounded-[2rem] bg-primary/10 flex items-center justify-center mx-auto shadow-inner">
                           <Trophy className="h-16 w-16 text-primary" />
                         </div>
                         <div className="space-y-4">
                           <h3 className="text-5xl font-headline font-bold text-slate-900">Unit Mastered!</h3>
                           <p className="text-muted-foreground text-xl font-medium">You have successfully demonstrated full proficiency in this architectural unit.</p>
                         </div>
                         <Button className="w-full h-16 rounded-[2rem] font-bold text-xl shadow-2xl shadow-primary/30" asChild>
                           <Link href="/courses/1/evaluation">Submit Evaluation & Finish <ArrowRight className="h-6 w-6 ml-3" /></Link>
                         </Button>
                      </div>
                    ) : (
                      <div className="space-y-10">
                        <div className="h-32 w-32 rounded-[2rem] bg-destructive/10 flex items-center justify-center mx-auto">
                          <XCircle className="h-16 w-16 text-destructive" />
                        </div>
                        <div className="space-y-4">
                          <h3 className="text-5xl font-headline font-bold text-slate-900">Review Advised</h3>
                          <p className="text-muted-foreground text-xl font-medium">Some concepts require further attention. Review the core material before your next attempt.</p>
                        </div>
                        
                        <div className="space-y-4 text-left">
                          {quizResult.feedback.map((f: any, i: number) => (
                            <div key={i} className={cn("p-6 rounded-3xl border-2", f.isCorrect ? "bg-green-50/50 border-green-100" : "bg-red-50/50 border-red-100")}>
                              <p className="font-bold text-slate-900 text-lg">{f.qText}</p>
                              {!f.isCorrect && (
                                <p className="text-xs mt-4 font-bold text-green-700 uppercase tracking-[0.2em]">
                                  Guidance: {currentPool.questions[i].options[f.correctAns]}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>

                        {attemptsUsed < maxAttempts ? (
                          <div className="space-y-6">
                            <div className="flex items-center justify-center gap-3 text-orange-600 bg-orange-50 p-4 rounded-2xl border border-orange-100">
                              <AlertCircle className="h-5 w-5" />
                              <p className="text-sm font-bold uppercase tracking-widest">Attempt {attemptsUsed + 1} / {maxAttempts} Pools Utilized</p>
                            </div>
                            <Button onClick={handleRetry} className="w-full h-16 rounded-[2rem] font-bold text-xl shadow-lg">
                              <RotateCcw className="h-5 w-5 mr-3" /> Initialize Next Pool Attempt
                            </Button>
                          </div>
                        ) : (
                          <Card className="p-10 rounded-[3rem] bg-slate-900 text-white space-y-6 shadow-2xl">
                            <Lock className="h-12 w-12 text-primary mx-auto" />
                            <div className="space-y-2">
                              <h4 className="text-3xl font-headline font-bold">Assessments Locked</h4>
                              <p className="text-white/50 text-base">All unit pools have been exhausted. Please contact your instructor for credit reconciliation.</p>
                            </div>
                            <Button variant="secondary" asChild className="w-full h-14 rounded-2xl font-bold">
                              <Link href="/dashboard">Exit to Dashboard</Link>
                            </Button>
                          </Card>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
              
              {/* Back to Top for long pages */}
              {showBackToTop && (
                <Button 
                  onClick={scrollToTop}
                  className="fixed bottom-10 right-10 h-14 w-14 rounded-full shadow-2xl shadow-primary/40 animate-in fade-in zoom-in duration-300 z-[70]"
                  size="icon"
                >
                  <ArrowUp className="h-6 w-6" />
                </Button>
              )}
            </div>
          </Tabs>
        </div>

        {mockLesson.type === 'sandbox' && (
          <div className="flex-1 flex flex-col bg-[#0f0f0f] min-h-0 relative animate-in slide-in-from-right duration-1000">
            <div className="flex items-center justify-between px-8 py-5 bg-[#1a1a1a] border-b border-white/5 shrink-0">
               <div className="flex gap-2.5">
                  <div className="h-3.5 w-3.5 rounded-full bg-red-500/40" />
                  <div className="h-3.5 w-3.5 rounded-full bg-yellow-500/40" />
                  <div className="h-3.5 w-3.5 rounded-full bg-green-500/40" />
               </div>
               <Badge variant="outline" className="border-white/10 text-white/30 font-code text-[10px] tracking-widest uppercase px-4">Workspace Environment</Badge>
            </div>
            <textarea
              className="flex-1 w-full bg-transparent text-slate-100 p-10 font-code text-base outline-none resize-none custom-scrollbar-dark leading-relaxed"
              spellCheck={false}
              defaultValue={`// Instructional Lab Initialized...\n\nexport async function performImpactAnalysis(data) {\n  // Implement the real-time donation ticker logic here\n  return true;\n}`}
            />
            <div className="p-6 bg-[#1a1a1a] border-t border-white/5 flex justify-end gap-4">
               <Button onClick={() => {
                  setLabCompleted(true);
                  toast({ title: "Module Validated", description: "Technical objectives met. Assessment unlocked." });
               }} className="rounded-2xl h-14 px-10 gap-3 font-bold text-lg shadow-xl shadow-primary/10">
                  <Sparkles className="h-5 w-5" /> Execute Solution
               </Button>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar-dark::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-dark::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
      `}</style>
    </div>
  )
}
