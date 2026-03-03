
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
  MinusCircle
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { generateModuleContent } from "@/ai/flows/admin-content-generation-flow"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

const INDUSTRIES = ["Technology", "Healthcare", "Education", "Non-Profit", "Finance", "Arts", "Government"]
const AUDIENCES = ["All Students", "New Hires", "Senior Leadership", "Technical Staff", "External Partners"]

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
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const thumbnailInputRef = React.useRef<HTMLInputElement>(null)
  const videoUploadRef = React.useRef<HTMLInputElement>(null)

  const activeModule = modules.find(m => m.id === selectedModuleId)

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

  const handleThumbnailDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) {
      setCourseInfo({ ...courseInfo, thumbnail: URL.createObjectURL(file) })
      toast({ title: "Thumbnail Updated", description: "Image dropped successfully." })
    }
  }

  const handleSave = () => {
    toast({ title: "Curriculum Saved", description: "All changes have been synced to the database." })
  }

  const handleAddQuestion = (quizId: string) => {
    if (!activeModule) return
    const newQuestion: QuizQuestion = {
      id: 'q-' + Date.now(),
      text: "New Question Text",
      options: ["Initial Option 1", "Initial Option 2"], // Every question starts with 2 options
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

  return (
    <div className="space-y-6 lg:space-y-8 animate-in fade-in duration-500 pb-20 lg:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-background gap-4 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full bg-white shadow-sm">
            <Link href="/admin/courses"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div className="min-w-0">
            <h1 className="text-xl lg:text-2xl font-headline font-bold truncate">{courseInfo.title}</h1>
            <p className="text-muted-foreground text-xs flex items-center gap-2">
              <Layout className="h-4 w-4" /> {courseInfo.category} Editor
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSave} className="rounded-xl gap-2 h-11 px-6 font-bold shadow-lg shadow-primary/20">
            <Save className="h-5 w-5" /> Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar: Curriculum Outline */}
        <aside className="lg:col-span-4 space-y-6">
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
                        {!mod.isAvailable && <Badge variant="secondary" className="text-[8px] h-3.5 px-1 bg-destructive/10 text-destructive border-none uppercase">Hidden</Badge>}
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleMoveModule(idx, 'up'); }}>
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleMoveModule(idx, 'down'); }}>
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); setModules(modules.filter(m => m.id !== mod.id)); }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" size="sm" className="rounded-lg h-10 px-0" onClick={() => handleAddModule('video')}>
                  <Video className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" className="rounded-lg h-10 px-0" onClick={() => handleAddModule('document')}>
                  <FileText className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" className="rounded-lg h-10 px-0" onClick={() => handleAddModule('sandbox')}>
                  <Terminal className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </aside>

        {/* Main Workspace: Module Detail Editor */}
        <main className="lg:col-span-8 space-y-6">
          {activeModule ? (
            <Card className="border-none shadow-sm rounded-2xl bg-white min-h-[600px] overflow-hidden">
              <Tabs defaultValue="content" className="w-full h-full flex flex-col">
                <TabsList className="w-full justify-start bg-background/50 p-1 h-14 px-6 border-b rounded-none shrink-0 overflow-x-auto scrollbar-hide flex-nowrap">
                  <TabsTrigger value="content" className="rounded-xl px-6 shrink-0">Lesson Material</TabsTrigger>
                  <TabsTrigger value="quizzes" className="rounded-xl px-6 shrink-0">Quiz Pools</TabsTrigger>
                  <TabsTrigger value="resources" className="rounded-xl px-6 shrink-0">Resources</TabsTrigger>
                  <TabsTrigger value="settings" className="rounded-xl px-6 shrink-0">Advanced</TabsTrigger>
                </TabsList>
                
                <div className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar">
                  <TabsContent value="content" className="space-y-6 mt-0">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h2 className="text-2xl font-headline font-bold">Content Editor</h2>
                          <Badge className="bg-primary/10 text-primary border-none text-[10px] uppercase font-bold px-2">
                             {activeModule.type} Module
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">Draft the primary material for this specific lesson type.</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button 
                          onClick={handleGenerate} 
                          disabled={isGenerating}
                          className="rounded-xl bg-primary/10 text-primary border-none hover:bg-primary/20 gap-2 font-bold shadow-none"
                        >
                          {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} AI Refine
                        </Button>
                      </div>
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
                        <Card className="p-6 bg-slate-50/50 border-2 border-dashed border-slate-200 rounded-2xl space-y-6">
                          <div className="flex items-center justify-between">
                            <Label className="font-bold text-lg flex items-center gap-2"><Clapperboard className="h-5 w-5" /> Video Asset</Label>
                            <RadioGroup 
                              value={activeModule.videoSourceType} 
                              onValueChange={(val: 'link' | 'upload') => handleUpdateModule(selectedModuleId, { videoSourceType: val })}
                              className="flex gap-4"
                            >
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="link" id="v-link" />
                                <Label htmlFor="v-link">Link</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="upload" id="v-upload" />
                                <Label htmlFor="v-upload">Upload</Label>
                              </div>
                            </RadioGroup>
                          </div>

                          {activeModule.videoSourceType === 'link' ? (
                            <div className="space-y-2">
                              <Label className="text-xs uppercase font-bold text-muted-foreground">External URL (YouTube, Vimeo, MP4)</Label>
                              <div className="relative">
                                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input 
                                  value={activeModule.videoUrl} 
                                  onChange={(e) => handleUpdateModule(selectedModuleId, { videoUrl: e.target.value })}
                                  className="h-11 rounded-xl pl-10"
                                  placeholder="https://example.com/video.mp4"
                                />
                              </div>
                            </div>
                          ) : (
                            <div 
                              className="border-2 border-dashed rounded-xl p-8 text-center bg-white hover:bg-slate-50 transition-all cursor-pointer group"
                              onClick={() => videoUploadRef.current?.click()}
                            >
                              <input type="file" hidden ref={videoUploadRef} accept="video/*" />
                              <Clapperboard className="h-8 w-8 text-primary/40 mx-auto mb-2" />
                              <p className="font-bold text-sm">Upload Video Asset</p>
                              <p className="text-xs text-muted-foreground">MP4, WebM formats supported.</p>
                            </div>
                          )}
                        </Card>
                      )}

                      {activeModule.type === 'document' && (
                        <div className="space-y-4">
                          <Label className="font-bold text-lg flex items-center gap-2"><FileText className="h-5 w-5" /> Narrative & Guide</Label>
                          <Textarea 
                            className="min-h-[500px] rounded-2xl bg-background/20 p-6 leading-relaxed font-body text-base"
                            value={activeModule.content}
                            onChange={(e) => handleUpdateModule(selectedModuleId, { content: e.target.value })}
                            placeholder="Write your comprehensive lesson material here..."
                          />
                        </div>
                      )}

                      {activeModule.type === 'sandbox' && (
                        <div className="space-y-6">
                           <div className="space-y-4">
                              <Label className="font-bold text-lg flex items-center gap-2"><Terminal className="h-5 w-5" /> Lab Scenario</Label>
                              <Textarea 
                                className="min-h-[150px] rounded-2xl bg-background/20 p-6"
                                value={activeModule.description}
                                onChange={(e) => handleUpdateModule(selectedModuleId, { description: e.target.value })}
                                placeholder="Describe the problem the student needs to solve..."
                              />
                           </div>
                           <div className="space-y-4">
                              <Label className="font-bold text-lg flex items-center gap-2"><PlusCircle className="h-5 w-5" /> Interaction Steps</Label>
                              <Textarea 
                                className="min-h-[300px] rounded-2xl bg-slate-900 text-white font-code p-6"
                                value={activeModule.content}
                                onChange={(e) => handleUpdateModule(selectedModuleId, { content: e.target.value })}
                                placeholder="// Define the workspace initialization or lab steps..."
                              />
                           </div>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="quizzes" className="space-y-8 mt-0">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="font-headline font-bold text-xl">Assessment Framework</h3>
                        <p className="text-xs text-muted-foreground font-medium">Retry attempts are dynamically linked to total pool count ({activeModule.quizzes.length}).</p>
                      </div>
                      <Button onClick={() => {
                        handleUpdateModule(activeModule.id, { quizzes: [...activeModule.quizzes, { id: 'qz-'+Date.now(), title: `Pool ${String.fromCharCode(65 + activeModule.quizzes.length)}`, questions: [] }] })
                      }} variant="outline" className="rounded-xl gap-2 h-11">
                        <Plus className="h-4 w-4" /> Add Pool
                      </Button>
                    </div>

                    {activeModule.quizzes.map((quiz, qidx) => (
                      <Card key={quiz.id} className="border-2 border-background rounded-2xl bg-slate-50/50 p-6 space-y-6">
                         <div className="flex items-center justify-between">
                            <div className="flex-1 max-w-sm">
                              <Label className="text-[10px] font-bold uppercase text-muted-foreground mb-2 block">Pool Identity</Label>
                              <Input 
                                value={quiz.title} 
                                onChange={(e) => {
                                  handleUpdateModule(activeModule.id, { quizzes: activeModule.quizzes.map(q => q.id === quiz.id ? { ...q, title: e.target.value } : q) })
                                }}
                                className="font-bold bg-white h-10"
                              />
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => {
                              handleUpdateModule(activeModule.id, { quizzes: activeModule.quizzes.filter(q => q.id !== quiz.id) })
                            }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                         </div>

                         <div className="space-y-6">
                            {quiz.questions.map((question, qnIdx) => (
                              <div key={question.id} className="bg-white p-6 rounded-xl border space-y-4 shadow-sm relative group">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-destructive"
                                  onClick={() => {
                                    const updatedQuizzes = activeModule.quizzes.map(q => 
                                      q.id === quiz.id ? { ...q, questions: q.questions.filter(qn => qn.id !== question.id) } : q
                                    )
                                    handleUpdateModule(activeModule.id, { quizzes: updatedQuizzes })
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                                
                                <div className="space-y-2">
                                  <Label className="text-xs font-bold text-primary flex items-center gap-2">
                                    Question {qnIdx + 1}
                                  </Label>
                                  <Input 
                                    value={question.text}
                                    onChange={(e) => handleUpdateQuestion(quiz.id, question.id, { text: e.target.value })}
                                    className="font-medium"
                                    placeholder="Enter question text..."
                                  />
                                </div>

                                <div className="space-y-3">
                                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Options (Mark correct answer)</Label>
                                  <RadioGroup 
                                    value={question.correctAnswer.toString()} 
                                    onValueChange={(val) => handleUpdateQuestion(quiz.id, question.id, { correctAnswer: parseInt(val) })}
                                    className="space-y-2"
                                  >
                                    {question.options.map((opt, optIdx) => (
                                      <div key={optIdx} className="flex items-center gap-3 bg-slate-50 p-2 pl-3 rounded-lg border group/opt">
                                        <RadioGroupItem value={optIdx.toString()} id={`ans-${quiz.id}-${question.id}-${optIdx}`} />
                                        <Input 
                                          value={opt}
                                          onChange={(e) => {
                                            const newOptions = [...question.options]
                                            newOptions[optIdx] = e.target.value
                                            handleUpdateQuestion(quiz.id, question.id, { options: newOptions })
                                          }}
                                          className="bg-transparent border-none focus-visible:ring-0 h-8 text-sm"
                                        />
                                        <Button 
                                          variant="ghost" 
                                          size="icon" 
                                          className="h-7 w-7 text-muted-foreground hover:text-destructive opacity-0 group-hover/opt:opacity-100 transition-opacity"
                                          onClick={() => handleRemoveOption(quiz.id, question.id, optIdx)}
                                        >
                                          <MinusCircle className="h-3.5 w-3.5" />
                                        </Button>
                                      </div>
                                    ))}
                                  </RadioGroup>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="rounded-lg h-8 text-xs font-bold gap-2 text-primary"
                                    onClick={() => handleAddOption(quiz.id, question.id)}
                                  >
                                    <Plus className="h-3 w-3" /> Add Choice
                                  </Button>
                                </div>
                              </div>
                            ))}
                            <Button variant="outline" className="w-full border-dashed rounded-xl h-12 gap-2" onClick={() => handleAddQuestion(quiz.id)}>
                              <PlusCircle className="h-4 w-4" /> New Question to Pool
                            </Button>
                         </div>
                      </Card>
                    ))}
                  </TabsContent>

                  <TabsContent value="resources" className="space-y-6 mt-0">
                    <div 
                      className="border-2 border-dashed rounded-3xl p-12 text-center bg-background/10 hover:bg-background/20 transition-all cursor-pointer group"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input type="file" multiple hidden ref={fileInputRef} onChange={handleFileUpload} />
                      <UploadCloud className="h-12 w-12 text-primary/40 mx-auto mb-4" />
                      <p className="font-bold text-lg">Downloadable Assets</p>
                      <p className="text-sm text-muted-foreground">Click to browse or drag PDF, ZIP, or DOCX files here.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeModule.resources.map((res) => (
                        <div key={res.id} className="p-4 rounded-xl border bg-white flex items-center justify-between group">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-primary" />
                            <div>
                              <p className="text-sm font-bold truncate max-w-[150px]">{res.name}</p>
                              <p className="text-[10px] text-muted-foreground uppercase">{res.size}</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => {
                            handleUpdateModule(activeModule.id, { resources: activeModule.resources.filter(r => r.id !== res.id) })
                          }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="settings" className="space-y-10 mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                      <div className="space-y-8">
                        <div className="space-y-4">
                          <Label className="flex items-center gap-2 text-lg font-bold text-foreground">
                            <Briefcase className="h-5 w-5 text-primary" /> Multi-Industry Alignment
                          </Label>
                          <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border">
                            {INDUSTRIES.map((industry) => (
                              <div key={industry} className="flex items-center space-x-2">
                                <Checkbox 
                                  id={`ind-${industry}`} 
                                  checked={courseInfo.industries.includes(industry)}
                                  onCheckedChange={() => toggleIndustry(industry)}
                                />
                                <Label htmlFor={`ind-${industry}`} className="text-sm cursor-pointer">{industry}</Label>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <Label className="flex items-center gap-2 text-lg font-bold text-foreground">
                            <Users className="h-5 w-5 text-primary" /> Segment Targeting
                          </Label>
                          <div className="grid grid-cols-1 gap-3 p-4 bg-slate-50 rounded-2xl border">
                            {AUDIENCES.map((audience) => (
                              <div key={audience} className="flex items-center space-x-2">
                                <Checkbox 
                                  id={`aud-${audience}`} 
                                  checked={courseInfo.targetAudiences.includes(audience)}
                                  onCheckedChange={() => toggleAudience(audience)}
                                />
                                <Label htmlFor={`aud-${audience}`} className="text-sm cursor-pointer">{audience}</Label>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <Label className="flex items-center gap-2 text-lg font-bold text-foreground">
                            <Calendar className="h-5 w-5 text-primary" /> Access Window
                          </Label>
                          <Card className="p-4 bg-slate-50 rounded-2xl border space-y-4">
                            <RadioGroup 
                              value={courseInfo.availability.mode} 
                              onValueChange={(val: 'always' | 'scheduled') => setCourseInfo({
                                ...courseInfo,
                                availability: { ...courseInfo.availability, mode: val }
                              })}
                              className="flex gap-6"
                            >
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="always" id="av-always" />
                                <Label htmlFor="av-always">Always</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="scheduled" id="av-scheduled" />
                                <Label htmlFor="av-scheduled">Scheduled</Label>
                              </div>
                            </RadioGroup>

                            {courseInfo.availability.mode === 'scheduled' && (
                              <div className="space-y-4 pt-2 border-t border-slate-200">
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-1.5">
                                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Enrollment Opens</Label>
                                    <Input 
                                      type="datetime-local" 
                                      className="h-10 rounded-xl bg-white" 
                                      value={courseInfo.availability.from}
                                      onChange={(e) => setCourseInfo({
                                        ...courseInfo,
                                        availability: { ...courseInfo.availability, from: e.target.value }
                                      })}
                                    />
                                  </div>
                                  {!courseInfo.availability.isEndless && (
                                    <div className="space-y-1.5">
                                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Enrollment Closes</Label>
                                      <Input 
                                        type="datetime-local" 
                                        className="h-10 rounded-xl bg-white" 
                                        value={courseInfo.availability.to}
                                        onChange={(e) => setCourseInfo({
                                          ...courseInfo,
                                          availability: { ...courseInfo.availability, to: e.target.value }
                                        })}
                                      />
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Switch 
                                    checked={courseInfo.availability.isEndless}
                                    onCheckedChange={(val) => setCourseInfo({
                                      ...courseInfo,
                                      availability: { ...courseInfo.availability, isEndless: val }
                                    })}
                                  />
                                  <Label className="text-xs font-bold">Never expires</Label>
                                </div>
                              </div>
                            )}
                          </Card>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <Label className="flex items-center gap-2"><ImageIcon className="h-4 w-4" /> Thumbnail Gallery</Label>
                        <div 
                          className="relative aspect-video rounded-3xl overflow-hidden border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center cursor-pointer group hover:bg-slate-100 transition-colors"
                          onClick={() => thumbnailInputRef.current?.click()}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={handleThumbnailDrop}
                        >
                          <input type="file" hidden ref={thumbnailInputRef} onChange={handleThumbnailUpload} accept="image/*" />
                          {courseInfo.thumbnail ? (
                            <>
                              <Image src={courseInfo.thumbnail} alt="Thumbnail" fill className="object-cover" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Button variant="secondary" className="rounded-xl">Replace Hero Image</Button>
                              </div>
                            </>
                          ) : (
                            <div className="text-center space-y-2">
                               <ImageIcon className="h-12 w-12 text-slate-300 mx-auto" />
                               <p className="text-sm font-medium text-slate-400">Main Hero Thumbnail</p>
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-4">
                           <Label className="flex items-center gap-2"><Layout className="h-4 w-4" /> Curriculum Category</Label>
                           <Input 
                            value={courseInfo.category}
                            onChange={(e) => setCourseInfo({ ...courseInfo, category: e.target.value })}
                            className="h-12 rounded-xl"
                            placeholder="e.g. Impact Tech, AI Ethics"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="flex items-center gap-2">Proficiency Level</Label>
                          <Select value={courseInfo.difficulty} onValueChange={(val) => setCourseInfo({ ...courseInfo, difficulty: val })}>
                            <SelectTrigger className="rounded-xl h-12"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Beginner">Beginner</SelectItem>
                              <SelectItem value="Intermediate">Intermediate</SelectItem>
                              <SelectItem value="Advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="flex items-center justify-between p-6 rounded-2xl border bg-primary/5 mt-8">
                          <div className="space-y-1">
                            <Label className="text-base font-bold">Draft Status</Label>
                            <p className="text-xs text-muted-foreground">Drafts are invisible to students.</p>
                          </div>
                          <Switch 
                            checked={activeModule.isDraft} 
                            onCheckedChange={(val) => handleUpdateModule(selectedModuleId, { isDraft: val })} 
                          />
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </Card>
          ) : (
            <div className="flex flex-col items-center justify-center h-[600px] border-2 border-dashed rounded-3xl bg-white/50 p-8 text-center">
              <BookOpen className="h-16 w-16 text-primary/20 mb-4" />
              <h3 className="font-headline font-bold text-2xl">Initialize Workspace</h3>
              <p className="text-muted-foreground mt-2 max-w-sm">Select a module component from the sidebar to begin defining its educational content and assessment criteria.</p>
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
