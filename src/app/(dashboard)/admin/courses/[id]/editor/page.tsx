
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  Plus, 
  Video, 
  FileText, 
  Terminal, 
  ChevronUp,
  ChevronDown,
  Sparkles, 
  Save, 
  ArrowLeft,
  Loader2,
  Trash2,
  BookOpen,
  UploadCloud,
  X,
  Layout,
  Image as ImageIcon,
  Briefcase,
  PlusCircle,
  CheckCircle2,
  Calendar,
  Users,
  Link as LinkIcon,
  Clapperboard,
  Type,
  MinusCircle,
  Search,
  ArrowUp
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { generateModuleContent } from "@/ai/flows/admin-content-generation-flow"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

const INDUSTRIES = ["Technology", "Healthcare", "Education", "Non-Profit", "Finance", "Arts", "Government"]
const AUDIENCES = ["All Students", "New Hires", "Senior Leadership", "Technical Staff", "External Partners", "Marketing Team", "Sales Ops", "Product Managers", "HR Generalists"]

type Resource = {
  id: string
  name: string
  type: string
  size: string
}

type QuizQuestion = {
  id: string
  text: string
  options: string[]
  correctAnswer: number
}

type Quiz = {
  id: string
  title: string
  questions: QuizQuestion[]
}

type Module = {
  id: string
  title: string
  type: 'video' | 'document' | 'sandbox'
  description?: string
  content?: string
  videoUrl?: string
  videoSourceType: 'link' | 'upload'
  isDraft: boolean
  isAvailable: boolean
  duration: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  resources: Resource[]
  quizzes: Quiz[]
}

type AvailabilityConfig = {
  mode: 'always' | 'scheduled'
  from?: string
  to?: string
  isEndless: boolean
}

export default function CourseModuleEditor() {
  const [courseInfo, setCourseInfo] = React.useState({
    title: "New Course Project",
    category: "Web Development",
    industries: ["Technology"],
    difficulty: "Beginner",
    thumbnail: "https://picsum.photos/seed/thumb/800/450",
    availability: {
      mode: 'always',
      isEndless: true,
      from: '',
      to: ''
    } as AvailabilityConfig,
    targetAudiences: ["All Students"]
  })
  
  const [modules, setModules] = React.useState<Module[]>([
    { 
      id: '1', 
      title: 'Welcome to the Course', 
      type: 'video', 
      videoSourceType: 'link',
      description: "Getting started with our mission.", 
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      isDraft: false, 
      isAvailable: true,
      duration: 10,
      difficulty: 'beginner',
      resources: [{ id: 'r1', name: 'Course Syllabus.pdf', type: 'application/pdf', size: '1.2MB' }],
      quizzes: [
        { 
          id: 'z1', 
          title: 'Initial Quiz',
          questions: [
            { id: 'q1', text: 'What is the goal of this course?', options: ["Learn Technology", "Social Impact"], correctAnswer: 1 }
          ]
        }
      ]
    }
  ])
  
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [selectedModuleId, setSelectedModuleId] = React.useState<string | null>('1')
  const [audienceSearch, setAudienceSearch] = React.useState("")
  const [showBackToTop, setShowBackToTop] = React.useState(false)
  
  const scrollContainerRef = React.useRef<HTMLDivElement>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const thumbnailInputRef = React.useRef<HTMLInputElement>(null)
  const videoUploadRef = React.useRef<HTMLInputElement>(null)

  const activeModule = modules.find(m => m.id === selectedModuleId)

  React.useEffect(() => {
    const handleScroll = () => {
      if (scrollContainerRef.current) {
        setShowBackToTop(scrollContainerRef.current.scrollTop > 400)
      }
    }
    const container = scrollContainerRef.current
    container?.addEventListener('scroll', handleScroll)
    return () => container?.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleUpdateModule = (id: string | null, updates: Partial<Module>) => {
    if (!id) return
    setModules(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m))
  }

  const handleAddModule = (type: 'video' | 'document' | 'sandbox') => {
    const newModule: Module = {
      id: Math.random().toString(36).substr(2, 9),
      title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Module`,
      type,
      videoSourceType: 'link',
      description: "",
      content: "",
      isDraft: true,
      isAvailable: true,
      duration: 15,
      difficulty: 'beginner',
      resources: [],
      quizzes: [{ id: 'qz-'+Date.now(), title: 'Quiz Pool A', questions: [] }]
    }
    setModules([...modules, newModule])
    setSelectedModuleId(newModule.id)
  }

  const handleMoveModule = (idx: number, direction: 'up' | 'down') => {
    const newModules = [...modules]
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1
    if (targetIdx < 0 || targetIdx >= newModules.length) return
    [newModules[idx], newModules[targetIdx]] = [newModules[targetIdx], newModules[idx]]
    setModules(newModules)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || !activeModule) return
    const newResources: Resource[] = Array.from(files).map(f => ({
      id: Math.random().toString(36).substr(2, 9),
      name: f.name,
      type: f.type,
      size: (f.size / 1024 / 1024).toFixed(1) + 'MB'
    }))
    handleUpdateModule(activeModule.id, { resources: [...activeModule.resources, ...newResources] })
    toast({ title: "Resources Added", description: `${newResources.length} files attached.` })
  }

  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCourseInfo({ ...courseInfo, thumbnail: URL.createObjectURL(file) })
    toast({ title: "Thumbnail Updated", description: "Image preview has been generated." })
  }

  const handleSave = () => {
    toast({ title: "Curriculum Saved", description: "All changes have been synced to the database." })
  }

  const handleAddQuestion = (quizId: string) => {
    if (!activeModule) return
    const newQuestion: QuizQuestion = {
      id: 'q-' + Date.now(),
      text: "New Question Text",
      options: ["Option 1", "Option 2"],
      correctAnswer: 0
    }
    const updatedQuizzes = activeModule.quizzes.map(q => 
      q.id === quizId ? { ...q, questions: [...q.questions, newQuestion] } : q
    )
    handleUpdateModule(activeModule.id, { quizzes: updatedQuizzes })
  }

  const handleUpdateQuestion = (quizId: string, questionId: string, updates: Partial<QuizQuestion>) => {
    if (!activeModule) return
    const updatedQuizzes = activeModule.quizzes.map(q => {
      if (q.id === quizId) {
        return {
          ...q,
          questions: q.questions.map(question => 
            question.id === questionId ? { ...question, ...updates } : question
          )
        }
      }
      return q
    })
    handleUpdateModule(activeModule.id, { quizzes: updatedQuizzes })
  }

  const handleAddOption = (quizId: string, questionId: string) => {
    if (!activeModule) return
    const updatedQuizzes = activeModule.quizzes.map(q => {
      if (q.id === quizId) {
        return {
          ...q,
          questions: q.questions.map(qn => {
            if (qn.id === questionId) {
              return { ...qn, options: [...qn.options, `New Option ${qn.options.length + 1}`] }
            }
            return qn
          })
        }
      }
      return q
    })
    handleUpdateModule(activeModule.id, { quizzes: updatedQuizzes })
  }

  const handleRemoveOption = (quizId: string, questionId: string, optIdx: number) => {
    if (!activeModule) return
    const updatedQuizzes = activeModule.quizzes.map(q => {
      if (q.id === quizId) {
        return {
          ...q,
          questions: q.questions.map(qn => {
            if (qn.id === questionId) {
              if (qn.options.length <= 2) {
                toast({ title: "Action Denied", description: "Minimum 2 options required.", variant: "destructive" })
                return qn
              }
              const newOptions = qn.options.filter((_, i) => i !== optIdx)
              let newCorrect = qn.correctAnswer
              if (newCorrect === optIdx) newCorrect = 0
              else if (newCorrect > optIdx) newCorrect -= 1
              return { ...qn, options: newOptions, correctAnswer: newCorrect }
            }
            return qn
          })
        }
      }
      return q
    })
    handleUpdateModule(activeModule.id, { quizzes: updatedQuizzes })
  }

  const handleGenerate = async () => {
    if (!activeModule) return
    setIsGenerating(true)
    try {
      const result = await generateModuleContent({
        moduleTitle: activeModule.title,
        moduleType: activeModule.type,
        keywords: courseInfo.category,
        difficultyLevel: activeModule.difficulty
      })
      handleUpdateModule(activeModule.id, {
        description: result.description,
        content: result.contentOutline.join("\n\n")
      })
      toast({ title: "Content Generated", description: "AI has enhanced your module content." })
    } catch (err) {
      toast({ title: "Generation Failed", description: "Could not connect to AI service.", variant: "destructive" })
    } finally {
      setIsGenerating(false)
    }
  }

  const toggleIndustry = (industry: string) => {
    const current = [...courseInfo.industries]
    if (current.includes(industry)) {
      setCourseInfo({ ...courseInfo, industries: current.filter(i => i !== industry) })
    } else {
      setCourseInfo({ ...courseInfo, industries: [...current, industry] })
    }
  }

  const toggleAudience = (audience: string) => {
    const current = [...courseInfo.targetAudiences]
    if (current.includes(audience)) {
      setCourseInfo({ ...courseInfo, targetAudiences: current.filter(a => a !== audience) })
    } else {
      setCourseInfo({ ...courseInfo, targetAudiences: [...current, audience] })
    }
  }

  const filteredAudiences = AUDIENCES.filter(a => a.toLowerCase().includes(audienceSearch.toLowerCase()))

  return (
    <div className="space-y-6 lg:space-y-8 animate-in fade-in duration-500 pb-20 lg:pb-0 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-background gap-4 sticky top-0 z-50 shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full bg-white shadow-sm">
            <Link href="/admin/courses"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div className="min-w-0">
            <h1 className="text-xl lg:text-2xl font-headline font-bold truncate">{courseInfo.title}</h1>
            <p className="text-muted-foreground text-xs flex items-center gap-2">
              <Layout className="h-4 w-4" /> Curriculum Workspace
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSave} className="rounded-xl gap-2 h-11 px-6 font-bold shadow-lg shadow-primary/20">
            <Save className="h-5 w-5" /> Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start flex-1 min-h-0">
        {/* Sidebar: Curriculum Outline */}
        <aside className="lg:col-span-4 space-y-6 h-full overflow-y-auto custom-scrollbar pr-2">
          <Card className="border-none shadow-sm rounded-2xl bg-white overflow-hidden">
            <CardHeader className="pb-3 space-y-4 border-b border-background bg-primary/5">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Course Metadata</Label>
                <Input 
                  value={courseInfo.title}
                  onChange={(e) => setCourseInfo({ ...courseInfo, title: e.target.value })}
                  className="rounded-xl h-11 bg-white font-bold"
                  placeholder="Course Title"
                />
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-2">
                {modules.map((mod, idx) => (
                  <div 
                    key={mod.id}
                    onClick={() => setSelectedModuleId(mod.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer group ${
                      selectedModuleId === mod.id ? 'border-primary bg-primary/5' : 'border-background hover:bg-background/50'
                    }`}
                  >
                    <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center border font-bold text-xs">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate">{mod.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-[8px] h-3.5 px-1.5 uppercase tracking-tighter">
                          {mod.type === 'video' && <Video className="h-2 w-2 mr-1" />}
                          {mod.type === 'document' && <FileText className="h-2 w-2 mr-1" />}
                          {mod.type === 'sandbox' && <Terminal className="h-2 w-2 mr-1" />}
                          {mod.type}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleMoveModule(idx, 'up'); }}>
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleMoveModule(idx, 'down'); }}>
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2">
                <Button variant="outline" size="sm" className="rounded-lg h-10 px-0 flex flex-col gap-1 py-1" onClick={() => handleAddModule('video')}>
                  <Video className="h-4 w-4" />
                  <span className="text-[8px] uppercase font-bold">Video</span>
                </Button>
                <Button variant="outline" size="sm" className="rounded-lg h-10 px-0 flex flex-col gap-1 py-1" onClick={() => handleAddModule('document')}>
                  <FileText className="h-4 w-4" />
                  <span className="text-[8px] uppercase font-bold">Doc</span>
                </Button>
                <Button variant="outline" size="sm" className="rounded-lg h-10 px-0 flex flex-col gap-1 py-1" onClick={() => handleAddModule('sandbox')}>
                  <Terminal className="h-4 w-4" />
                  <span className="text-[8px] uppercase font-bold">Lab</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </aside>

        {/* Main Workspace: Module Detail Editor */}
        <main className="lg:col-span-8 h-full flex flex-col min-h-0 relative">
          {activeModule ? (
            <Card className="border-none shadow-sm rounded-2xl bg-white flex-1 flex flex-col min-h-0 overflow-hidden relative">
              <Tabs defaultValue="content" className="w-full flex-1 flex flex-col min-h-0">
                <TabsList className="w-full justify-start bg-background/50 p-1 h-14 px-6 border-b rounded-none shrink-0 overflow-x-auto scrollbar-hide flex-nowrap">
                  <TabsTrigger value="content" className="rounded-xl px-6 shrink-0 font-bold text-xs uppercase tracking-widest">Lesson Material</TabsTrigger>
                  <TabsTrigger value="quizzes" className="rounded-xl px-6 shrink-0 font-bold text-xs uppercase tracking-widest">Quiz Pools</TabsTrigger>
                  <TabsTrigger value="resources" className="rounded-xl px-6 shrink-0 font-bold text-xs uppercase tracking-widest">Resources</TabsTrigger>
                  <TabsTrigger value="settings" className="rounded-xl px-6 shrink-0 font-bold text-xs uppercase tracking-widest">Settings</TabsTrigger>
                </TabsList>
                
                <div 
                  ref={scrollContainerRef}
                  className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar relative"
                >
                  <TabsContent value="content" className="space-y-8 mt-0 animate-in fade-in slide-in-from-right-4 duration-500">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h2 className="text-2xl font-headline font-bold">Content Editor</h2>
                          <Badge className="bg-primary/10 text-primary border-none text-[10px] uppercase font-bold px-2">
                             {activeModule.type}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground font-medium">Design the primary educational narrative for this module.</p>
                      </div>
                      <Button 
                        onClick={handleGenerate} 
                        disabled={isGenerating}
                        className="rounded-xl bg-primary/10 text-primary border-none hover:bg-primary/20 gap-2 font-bold shadow-none h-11"
                      >
                        {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} AI Refine
                      </Button>
                    </div>
                    
                    <div className="space-y-4">
                      <Label className="font-bold text-lg">Module Title</Label>
                      <Input 
                        value={activeModule.title} 
                        onChange={(e) => handleUpdateModule(selectedModuleId, { title: e.target.value })}
                        className="h-12 rounded-xl text-lg font-medium"
                      />
                    </div>

                    <div className="space-y-8 pt-4">
                      {activeModule.type === 'video' && (
                        <Card className="p-8 bg-slate-50/50 border-2 border-dashed border-slate-200 rounded-3xl space-y-8">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <Label className="font-bold text-lg flex items-center gap-2"><Clapperboard className="h-5 w-5 text-primary" /> Video Configuration</Label>
                            <RadioGroup 
                              value={activeModule.videoSourceType} 
                              onValueChange={(val: 'link' | 'upload') => handleUpdateModule(selectedModuleId, { videoSourceType: val })}
                              className="flex gap-4"
                            >
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="link" id="v-link" />
                                <Label htmlFor="v-link" className="font-bold">Link</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="upload" id="v-upload" />
                                <Label htmlFor="v-upload" className="font-bold">Upload</Label>
                              </div>
                            </RadioGroup>
                          </div>

                          {activeModule.videoSourceType === 'link' ? (
                            <div className="space-y-3">
                              <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-[0.15em]">External Feed URL</Label>
                              <div className="relative">
                                <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input 
                                  value={activeModule.videoUrl} 
                                  onChange={(e) => handleUpdateModule(selectedModuleId, { videoUrl: e.target.value })}
                                  className="h-12 rounded-2xl pl-12"
                                  placeholder="https://youtube.com/..."
                                />
                              </div>
                            </div>
                          ) : (
                            <div 
                              className="border-2 border-dashed rounded-2xl p-12 text-center bg-white hover:bg-slate-50 transition-all cursor-pointer group"
                              onClick={() => videoUploadRef.current?.click()}
                            >
                              <input type="file" hidden ref={videoUploadRef} accept="video/*" />
                              <div className="h-16 w-16 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                                <Clapperboard className="h-8 w-8 text-primary" />
                              </div>
                              <p className="font-bold text-lg">Broadcast Asset Upload</p>
                              <p className="text-sm text-muted-foreground mt-1">MP4 or WebM formats (Max 500MB)</p>
                            </div>
                          )}
                        </Card>
                      )}

                      {activeModule.type === 'document' && (
                        <div className="space-y-4">
                          <Label className="font-bold text-lg flex items-center gap-2"><FileText className="h-5 w-5 text-primary" /> Narrative Guide</Label>
                          <Textarea 
                            className="min-h-[600px] rounded-3xl bg-background/20 p-8 leading-relaxed font-body text-lg border-2 border-slate-50 focus:bg-white"
                            value={activeModule.content}
                            onChange={(e) => handleUpdateModule(selectedModuleId, { content: e.target.value })}
                            placeholder="Draft your long-form lesson content here..."
                          />
                        </div>
                      )}

                      {activeModule.type === 'sandbox' && (
                        <div className="space-y-8">
                           <div className="space-y-4">
                              <Label className="font-bold text-lg flex items-center gap-2"><Terminal className="h-5 w-5 text-primary" /> Lab Objective</Label>
                              <Textarea 
                                className="min-h-[150px] rounded-2xl bg-slate-50 p-6 border-none"
                                value={activeModule.description}
                                onChange={(e) => handleUpdateModule(selectedModuleId, { description: e.target.value })}
                                placeholder="State the problem the student needs to solve..."
                              />
                           </div>
                           <div className="space-y-4">
                              <Label className="font-bold text-lg flex items-center gap-2"><PlusCircle className="h-5 w-5 text-primary" /> Interaction Flow</Label>
                              <Textarea 
                                className="min-h-[400px] rounded-3xl bg-slate-900 text-slate-100 font-code p-8 leading-loose"
                                value={activeModule.content}
                                onChange={(e) => handleUpdateModule(selectedModuleId, { content: e.target.value })}
                                placeholder="// Define the workspace state or lab instructions..."
                              />
                           </div>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="quizzes" className="space-y-8 mt-0 animate-in fade-in slide-in-from-right-4 duration-500">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="font-headline font-bold text-2xl">Assessment Framework</h3>
                        <p className="text-sm text-muted-foreground font-medium">Pools define total retry capacity ({activeModule.quizzes.length}).</p>
                      </div>
                      <Button onClick={() => {
                        handleUpdateModule(activeModule.id, { quizzes: [...activeModule.quizzes, { id: 'qz-'+Date.now(), title: `Pool ${String.fromCharCode(65 + activeModule.quizzes.length)}`, questions: [] }] })
                      }} variant="outline" className="rounded-xl gap-2 h-11 border-primary/20 text-primary">
                        <Plus className="h-4 w-4" /> Add Question Pool
                      </Button>
                    </div>

                    <div className="space-y-8">
                      {activeModule.quizzes.map((quiz, qidx) => (
                        <Card key={quiz.id} className="border-none shadow-sm rounded-3xl bg-slate-50/50 p-8 space-y-8">
                          <div className="flex items-center justify-between">
                              <div className="flex-1 max-sm:w-full max-w-sm">
                                <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-[0.2em] mb-2 block">Pool Label</Label>
                                <Input 
                                  value={quiz.title} 
                                  onChange={(e) => {
                                    handleUpdateModule(activeModule.id, { quizzes: activeModule.quizzes.map(q => q.id === quiz.id ? { ...q, title: e.target.value } : q) })
                                  }}
                                  className="font-bold bg-white h-11 rounded-xl"
                                />
                              </div>
                              <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:bg-destructive/10" onClick={() => {
                                handleUpdateModule(activeModule.id, { quizzes: activeModule.quizzes.filter(q => q.id !== quiz.id) })
                              }}><Trash2 className="h-5 w-5" /></Button>
                          </div>

                          <div className="space-y-8">
                              {quiz.questions.map((question, qnIdx) => (
                                <div key={question.id} className="bg-white p-8 rounded-[2rem] border-2 border-slate-100 space-y-6 shadow-sm relative group">
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-destructive rounded-full"
                                    onClick={() => {
                                      const updatedQuizzes = activeModule.quizzes.map(q => 
                                        q.id === quiz.id ? { ...q, questions: q.questions.filter(qn => qn.id !== question.id) } : q
                                      )
                                      handleUpdateModule(activeModule.id, { updatedQuizzes })
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                  
                                  <div className="space-y-3">
                                    <Label className="text-xs font-bold text-primary uppercase tracking-widest">
                                      Question {qnIdx + 1}
                                    </Label>
                                    <Input 
                                      value={question.text}
                                      onChange={(e) => handleUpdateQuestion(quiz.id, question.id, { text: e.target.value })}
                                      className="font-bold h-12 text-lg border-none bg-slate-50/50 px-0 focus-visible:ring-0"
                                      placeholder="Enter core question text..."
                                    />
                                  </div>

                                  <div className="space-y-4">
                                    <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-[0.1em]">Distractors & Key (Select correct)</Label>
                                    <RadioGroup 
                                      value={question.correctAnswer.toString()} 
                                      onValueChange={(val) => handleUpdateQuestion(quiz.id, question.id, { correctAnswer: parseInt(val) })}
                                      className="space-y-3"
                                    >
                                      {question.options.map((opt, optIdx) => (
                                        <div key={optIdx} className="flex items-center gap-4 bg-slate-50/50 p-3 pl-4 rounded-2xl border transition-all hover:bg-white hover:shadow-sm group/opt">
                                          <RadioGroupItem value={optIdx.toString()} id={`ans-${quiz.id}-${question.id}-${optIdx}`} />
                                          <Input 
                                            value={opt}
                                            onChange={(e) => {
                                              const newOptions = [...question.options]
                                              newOptions[optIdx] = e.target.value
                                              handleUpdateQuestion(quiz.id, question.id, { options: newOptions })
                                            }}
                                            className="bg-transparent border-none focus-visible:ring-0 h-8 text-sm font-medium"
                                          />
                                          <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover/opt:opacity-100 transition-opacity"
                                            onClick={() => handleRemoveOption(quiz.id, question.id, optIdx)}
                                          >
                                            <MinusCircle className="h-4 w-4" />
                                          </Button>
                                        </div>
                                      ))}
                                    </RadioGroup>
                                    <Button 
                                      variant="ghost" 
                                      size="sm" 
                                      className="rounded-xl h-10 text-xs font-bold gap-2 text-primary hover:bg-primary/5"
                                      onClick={() => handleAddOption(quiz.id, question.id)}
                                    >
                                      <Plus className="h-4 w-4" /> Add Option
                                    </Button>
                                  </div>
                                </div>
                              ))}
                              <Button variant="outline" className="w-full border-dashed border-2 rounded-2xl h-16 gap-3 text-lg font-bold bg-white hover:bg-slate-50" onClick={() => handleAddQuestion(quiz.id)}>
                                <PlusCircle className="h-5 w-5" /> New Question to Pool
                              </Button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="resources" className="space-y-8 mt-0 animate-in fade-in slide-in-from-right-4 duration-500">
                    <div 
                      className="border-2 border-dashed rounded-[2.5rem] p-16 text-center bg-slate-50/50 hover:bg-slate-50 hover:border-primary/40 transition-all cursor-pointer group"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input type="file" multiple hidden ref={fileInputRef} onChange={handleFileUpload} />
                      <div className="h-20 w-20 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                        <UploadCloud className="h-10 w-10 text-primary" />
                      </div>
                      <p className="font-bold text-2xl">Digital Handouts</p>
                      <p className="text-muted-foreground mt-2 max-w-sm mx-auto">Upload PDF worksheets, ZIP assets, or technical documentation (Max 100MB per file).</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeModule.resources.map((res) => (
                        <div key={res.id} className="p-5 rounded-2xl border bg-white flex items-center justify-between group shadow-sm">
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary">
                              <FileText className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="text-sm font-bold truncate max-w-[180px]">{res.name}</p>
                              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{res.size}</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" className="h-9 w-9 opacity-0 group-hover:opacity-100 text-destructive rounded-full" onClick={() => {
                            handleUpdateModule(activeModule.id, { resources: activeModule.resources.filter(r => r.id !== res.id) })
                          }}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="settings" className="space-y-12 mt-0 animate-in fade-in slide-in-from-right-4 duration-500 pb-12">
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                      <div className="space-y-12">
                        {/* Target Audiences - Searchable List */}
                        <div className="space-y-4">
                          <Label className="flex items-center gap-2 text-xl font-headline font-bold text-foreground">
                            <Users className="h-6 w-6 text-primary" /> Segment Targeting
                          </Label>
                          <Card className="rounded-[2rem] border-2 border-slate-100 overflow-hidden bg-white shadow-sm">
                            <div className="p-4 bg-slate-50/50 border-b relative">
                              <Search className="absolute left-7 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input 
                                placeholder="Filter audience segments..." 
                                value={audienceSearch}
                                onChange={(e) => setAudienceSearch(e.target.value)}
                                className="pl-12 h-11 rounded-xl bg-white border-slate-200"
                              />
                            </div>
                            <div className="p-4 max-h-[300px] overflow-y-auto custom-scrollbar space-y-2">
                              {filteredAudiences.map((audience) => (
                                <div 
                                  key={audience} 
                                  className={cn(
                                    "flex items-center justify-between p-3 rounded-xl transition-colors cursor-pointer group",
                                    courseInfo.targetAudiences.includes(audience) ? "bg-primary/5" : "hover:bg-slate-50"
                                  )}
                                  onClick={() => toggleAudience(audience)}
                                >
                                  <div className="flex items-center space-x-3">
                                    <Checkbox 
                                      id={`aud-${audience}`} 
                                      checked={courseInfo.targetAudiences.includes(audience)}
                                      onCheckedChange={() => toggleAudience(audience)}
                                      onClick={(e) => e.stopPropagation()}
                                    />
                                    <Label htmlFor={`aud-${audience}`} className="text-sm font-medium cursor-pointer">{audience}</Label>
                                  </div>
                                  {courseInfo.targetAudiences.includes(audience) && (
                                    <CheckCircle2 className="h-4 w-4 text-primary" />
                                  )}
                                </div>
                              ))}
                              {filteredAudiences.length === 0 && (
                                <p className="text-center py-8 text-xs font-bold text-muted-foreground uppercase tracking-widest">No matching segments</p>
                              )}
                            </div>
                            <div className="p-4 bg-slate-50/30 border-t flex flex-wrap gap-2">
                               {courseInfo.targetAudiences.map(aud => (
                                 <Badge key={aud} className="bg-white border-slate-200 text-slate-600 font-bold text-[9px] uppercase px-3 rounded-lg shadow-sm">
                                   {aud}
                                 </Badge>
                               ))}
                            </div>
                          </Card>
                        </div>

                        {/* Industry Alignment */}
                        <div className="space-y-4">
                          <Label className="flex items-center gap-2 text-xl font-headline font-bold text-foreground">
                            <Briefcase className="h-6 w-6 text-primary" /> Industry Alignment
                          </Label>
                          <div className="grid grid-cols-2 gap-3 p-6 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200">
                            {INDUSTRIES.map((industry) => (
                              <div key={industry} className="flex items-center space-x-3 bg-white p-3 rounded-xl shadow-sm border border-slate-100">
                                <Checkbox 
                                  id={`ind-${industry}`} 
                                  checked={courseInfo.industries.includes(industry)}
                                  onCheckedChange={() => toggleIndustry(industry)}
                                />
                                <Label htmlFor={`ind-${industry}`} className="text-sm font-bold cursor-pointer">{industry}</Label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-12">
                        {/* Access Window */}
                        <div className="space-y-4">
                          <Label className="flex items-center gap-2 text-xl font-headline font-bold text-foreground">
                            <Calendar className="h-6 w-6 text-primary" /> Access Protocol
                          </Label>
                          <Card className="p-8 bg-slate-50/50 rounded-[2.5rem] border-none shadow-inner space-y-8">
                            <RadioGroup 
                              value={courseInfo.availability.mode} 
                              onValueChange={(val: 'always' | 'scheduled') => setCourseInfo({
                                ...courseInfo,
                                availability: { ...courseInfo.availability, mode: val }
                              })}
                              className="flex gap-10"
                            >
                              <div className="flex items-center space-x-3">
                                <RadioGroupItem value="always" id="av-always" />
                                <Label htmlFor="av-always" className="text-base font-bold">Unrestricted</Label>
                              </div>
                              <div className="flex items-center space-x-3">
                                <RadioGroupItem value="scheduled" id="av-scheduled" />
                                <Label htmlFor="av-scheduled" className="text-base font-bold">Scheduled</Label>
                              </div>
                            </RadioGroup>

                            {courseInfo.availability.mode === 'scheduled' && (
                              <div className="space-y-6 pt-6 border-t border-slate-200 animate-in slide-in-from-top-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                  <div className="space-y-2">
                                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Enrollment Start</Label>
                                    <Input 
                                      type="datetime-local" 
                                      className="h-12 rounded-xl bg-white border-slate-200" 
                                      value={courseInfo.availability.from}
                                      onChange={(e) => setCourseInfo({
                                        ...courseInfo,
                                        availability: { ...courseInfo.availability, from: e.target.value }
                                      })}
                                    />
                                  </div>
                                  {!courseInfo.availability.isEndless && (
                                    <div className="space-y-2">
                                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Expiration</Label>
                                      <Input 
                                        type="datetime-local" 
                                        className="h-12 rounded-xl bg-white border-slate-200" 
                                        value={courseInfo.availability.to}
                                        onChange={(e) => setCourseInfo({
                                          ...courseInfo,
                                          availability: { ...courseInfo.availability, to: e.target.value }
                                        })}
                                      />
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center gap-3 bg-white p-4 rounded-2xl shadow-sm border">
                                  <Switch 
                                    checked={courseInfo.availability.isEndless}
                                    onCheckedChange={(val) => setCourseInfo({
                                      ...courseInfo,
                                      availability: { ...courseInfo.availability, isEndless: val }
                                    })}
                                  />
                                  <Label className="text-sm font-bold">Session never expires</Label>
                                </div>
                              </div>
                            )}
                          </Card>
                        </div>

                        {/* Thumbnail */}
                        <div className="space-y-4">
                          <Label className="flex items-center gap-2 text-xl font-headline font-bold"><ImageIcon className="h-6 w-6 text-primary" /> Promotional Assets</Label>
                          <div 
                            className="relative aspect-video rounded-[2.5rem] overflow-hidden border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center cursor-pointer group hover:bg-slate-100 transition-all shadow-sm"
                            onClick={() => thumbnailInputRef.current?.click()}
                          >
                            <input type="file" hidden ref={thumbnailInputRef} onChange={handleThumbnailUpload} accept="image/*" />
                            {courseInfo.thumbnail ? (
                              <>
                                <Image src={courseInfo.thumbnail} alt="Thumbnail" fill className="object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <Button variant="secondary" className="rounded-2xl font-bold h-12 shadow-xl">Update Hero Image</Button>
                                </div>
                              </>
                            ) : (
                              <div className="text-center space-y-3">
                                 <ImageIcon className="h-12 w-12 text-slate-300 mx-auto" />
                                 <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Course Thumbnail</p>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                           <div className="space-y-3">
                              <Label className="font-bold">Proficiency Rating</Label>
                              <Select value={courseInfo.difficulty} onValueChange={(val) => setCourseInfo({ ...courseInfo, difficulty: val })}>
                                <SelectTrigger className="rounded-2xl h-12 bg-slate-50 border-none font-bold"><SelectValue /></SelectTrigger>
                                <SelectContent className="rounded-xl">
                                  <SelectItem value="Beginner">Level: Beginner</SelectItem>
                                  <SelectItem value="Intermediate">Level: Intermediate</SelectItem>
                                  <SelectItem value="Advanced">Level: Advanced</SelectItem>
                                </SelectContent>
                              </Select>
                           </div>
                           <div className="space-y-3">
                              <Label className="font-bold">Module Visibility</Label>
                              <div className="flex items-center justify-between p-3 rounded-2xl border bg-primary/5 h-12">
                                <Label className="text-xs font-bold uppercase tracking-widest px-2">Is Draft?</Label>
                                <Switch 
                                  checked={activeModule.isDraft} 
                                  onCheckedChange={(val) => handleUpdateModule(selectedModuleId, { isDraft: val })} 
                                />
                              </div>
                           </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </div>

                {/* Back to Top Button */}
                {showBackToTop && (
                  <Button 
                    onClick={scrollToTop}
                    className="absolute bottom-8 right-8 h-12 w-12 rounded-full shadow-2xl shadow-primary/40 animate-in fade-in zoom-in duration-300 z-[60]"
                    size="icon"
                  >
                    <ArrowUp className="h-6 w-6" />
                  </Button>
                )}
              </Tabs>
            </Card>
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 border-2 border-dashed rounded-[3rem] bg-white/50 p-12 text-center animate-in fade-in duration-700">
              <div className="h-24 w-24 rounded-full bg-primary/5 flex items-center justify-center mb-6">
                <BookOpen className="h-12 w-12 text-primary/30" />
              </div>
              <h3 className="font-headline font-bold text-3xl">Workspace Ready</h3>
              <p className="text-muted-foreground mt-3 max-w-sm font-medium">Select or create a module from the left panel to begin your instructional design process.</p>
            </div>
          )}
        </main>
      </div>
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
    </div>
  )
}
