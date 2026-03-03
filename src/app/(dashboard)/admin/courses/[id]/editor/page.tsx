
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
  HelpCircle,
  Copy
} from "lucide-react"
import Link from "next/link"
import { generateModuleContent } from "@/ai/flows/admin-content-generation-flow"
import { toast } from "@/hooks/use-toast"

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
  isDraft: boolean
  duration: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  resources: Resource[]
  quizzes: Quiz[]
}

export default function CourseModuleEditor() {
  const [courseInfo, setCourseInfo] = React.useState({
    title: "New Course Project",
    category: "Web Development",
    difficulty: "Beginner"
  })
  
  const [modules, setModules] = React.useState<Module[]>([
    { 
      id: '1', 
      title: 'Welcome to the Course', 
      type: 'video', 
      description: "Getting started with our mission.", 
      isDraft: false, 
      duration: 10,
      difficulty: 'beginner',
      resources: [{ id: 'r1', name: 'Course Syllabus.pdf', type: 'application/pdf', size: '1.2MB' }],
      quizzes: [
        { 
          id: 'z1', 
          title: 'Initial Quiz',
          questions: [
            { id: 'q1', text: 'What is the goal of this course?', options: ['Learn Tech', 'Save World', 'Both', 'Neither'], correctAnswer: 2 }
          ]
        }
      ]
    }
  ])
  
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [selectedModuleId, setSelectedModuleId] = React.useState<string | null>('1')
  const fileInputRef = React.useRef<HTMLInputElement>(null)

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
      description: "",
      isDraft: true,
      duration: 15,
      difficulty: 'beginner',
      resources: [],
      quizzes: [{ id: 'qz-'+Date.now(), title: 'Initial Quiz', questions: [] }]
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

  const handleAddQuiz = () => {
    if (!activeModule) return
    const newQuiz: Quiz = {
      id: 'qz-' + Math.random().toString(36).substr(2, 9),
      title: 'Quiz Pool ' + (activeModule.quizzes.length + 1),
      questions: []
    }
    handleUpdateModule(activeModule.id, { quizzes: [...activeModule.quizzes, newQuiz] })
  }

  const handleAddQuestion = (quizId: string) => {
    if (!activeModule) return
    const newQuestion: QuizQuestion = {
      id: 'q-' + Math.random().toString(36).substr(2, 9),
      text: "New Question Text?",
      options: ["Option A", "Option B", "Option C", "Option D"],
      correctAnswer: 0
    }
    handleUpdateModule(activeModule.id, {
      quizzes: activeModule.quizzes.map(qz => qz.id === quizId 
        ? { ...qz, questions: [...qz.questions, newQuestion] } 
        : qz
      )
    })
  }

  const handleUpdateQuestion = (quizId: string, qId: string, updates: Partial<QuizQuestion>) => {
    if (!activeModule) return
    handleUpdateModule(activeModule.id, {
      quizzes: activeModule.quizzes.map(qz => qz.id === quizId 
        ? { ...qz, questions: qz.questions.map(q => q.id === qId ? { ...q, ...updates } : q) } 
        : qz
      )
    })
  }

  const handleSave = () => {
    toast({ title: "Curriculum Saved", description: "All changes have been synced to the database." })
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
        description: result.description + "\n\nLearning Objectives:\n" + result.learningObjectives.join("\n"),
      })
      toast({ title: "Content Generated", description: "AI has enhanced your module description." })
    } catch (err) {
      toast({ title: "Generation Failed", description: "Could not connect to AI service.", variant: "destructive" })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-6 lg:space-y-8 animate-in fade-in duration-500 pb-20 lg:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-background gap-4 sticky top-0 z-20">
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
                  className="rounded-xl h-11 bg-white"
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
                      <p className="text-[10px] text-muted-foreground uppercase">{mod.type}</p>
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
              <Button variant="outline" className="w-full rounded-xl border-dashed h-12 gap-2" onClick={() => handleAddModule('video')}>
                <Plus className="h-4 w-4" /> Add New Module
              </Button>
            </CardContent>
          </Card>
        </aside>

        {/* Main Workspace: Module Detail Editor */}
        <main className="lg:col-span-8 space-y-6">
          {activeModule ? (
            <Card className="border-none shadow-sm rounded-2xl bg-white min-h-[600px] overflow-hidden">
              <Tabs defaultValue="content" className="w-full">
                <TabsList className="w-full justify-start bg-background/50 p-1 h-14 px-6 border-b rounded-none">
                  <TabsTrigger value="content" className="rounded-xl px-6">Lesson Content</TabsTrigger>
                  <TabsTrigger value="quizzes" className="rounded-xl px-6">Quiz Pools</TabsTrigger>
                  <TabsTrigger value="resources" className="rounded-xl px-6">Resources</TabsTrigger>
                  <TabsTrigger value="settings" className="rounded-xl px-6">Advanced</TabsTrigger>
                </TabsList>
                
                <div className="p-6 lg:p-8">
                  <TabsContent value="content" className="space-y-6 mt-0">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h2 className="text-2xl font-headline font-bold">Module Composition</h2>
                        <p className="text-sm text-muted-foreground">Draft your educational material and lab steps.</p>
                      </div>
                      <Button 
                        onClick={handleGenerate} 
                        disabled={isGenerating}
                        className="rounded-xl bg-primary/10 text-primary border-none hover:bg-primary/20 gap-2 font-bold shadow-none"
                      >
                        {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} AI Assistant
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
                    <div className="space-y-4">
                      <Label className="font-bold text-lg">Instructions & Narrative</Label>
                      <Textarea 
                        className="min-h-[300px] rounded-2xl bg-background/20 p-6 leading-relaxed"
                        value={activeModule.description}
                        onChange={(e) => handleUpdateModule(selectedModuleId, { description: e.target.value })}
                        placeholder="Define what the student needs to learn and do..."
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="quizzes" className="space-y-8 mt-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline font-bold text-xl">Module Quiz Management</h3>
                      <Button onClick={handleAddQuiz} variant="outline" className="rounded-xl gap-2">
                        <Plus className="h-4 w-4" /> Create New Quiz Pool
                      </Button>
                    </div>

                    <div className="space-y-6">
                      {activeModule.quizzes.map((quiz, qidx) => (
                        <Card key={quiz.id} className="border-2 border-background rounded-2xl bg-slate-50/50">
                          <CardHeader className="flex flex-row items-center justify-between border-b bg-white rounded-t-2xl">
                            <div>
                              <CardTitle className="text-base font-bold">Quiz Pool #{qidx + 1}</CardTitle>
                              <CardDescription>Questions are randomized from pools if a student fails.</CardDescription>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => {
                              handleUpdateModule(activeModule.id, { quizzes: activeModule.quizzes.filter(qz => qz.id !== quiz.id) })
                            }}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </CardHeader>
                          <CardContent className="p-6 space-y-6">
                            {quiz.questions.map((q, sidx) => (
                              <div key={q.id} className="p-4 bg-white rounded-xl border space-y-4">
                                <div className="flex items-center justify-between">
                                  <Badge variant="outline">Question {sidx + 1}</Badge>
                                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => {
                                    handleUpdateModule(activeModule.id, {
                                      quizzes: activeModule.quizzes.map(qz => qz.id === quiz.id 
                                        ? { ...qz, questions: qz.questions.filter(qu => qu.id !== q.id) } 
                                        : qz
                                      )
                                    })
                                  }}>
                                    <X className="h-3 w-3" />
                                  </Button>
                                </div>
                                <Input 
                                  value={q.text}
                                  onChange={(e) => handleUpdateQuestion(quiz.id, q.id, { text: e.target.value })}
                                  placeholder="Enter the question..."
                                  className="font-bold border-none bg-background/50"
                                />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {q.options.map((opt, oidx) => (
                                    <div key={oidx} className="flex items-center gap-2">
                                      <Switch 
                                        checked={q.correctAnswer === oidx}
                                        onCheckedChange={() => handleUpdateQuestion(quiz.id, q.id, { correctAnswer: oidx })}
                                      />
                                      <Input 
                                        value={opt}
                                        onChange={(e) => {
                                          const newOpts = [...q.options]
                                          newOpts[oidx] = e.target.value
                                          handleUpdateQuestion(quiz.id, q.id, { options: newOpts })
                                        }}
                                        className="h-9 text-xs"
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                            <Button variant="outline" size="sm" className="w-full rounded-lg border-dashed" onClick={() => handleAddQuestion(quiz.id)}>
                              <Plus className="h-3 w-3 mr-2" /> Add Question to Pool
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="resources" className="space-y-6 mt-0">
                    <h3 className="font-headline font-bold text-xl">Downloadable Resources</h3>
                    <div 
                      className="border-2 border-dashed rounded-3xl p-12 text-center bg-background/10 hover:bg-background/20 transition-all cursor-pointer group"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault()
                        const files = e.dataTransfer.files
                        if (files.length > 0 && activeModule) {
                          const newResources: Resource[] = Array.from(files).map(f => ({
                            id: Math.random().toString(36).substr(2, 9),
                            name: f.name,
                            type: f.type,
                            size: (f.size / 1024 / 1024).toFixed(1) + 'MB'
                          }))
                          handleUpdateModule(activeModule.id, { resources: [...activeModule.resources, ...newResources] })
                        }
                      }}
                    >
                      <input type="file" multiple hidden ref={fileInputRef} onChange={handleFileUpload} />
                      <UploadCloud className="h-12 w-12 text-primary/40 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                      <p className="font-bold">Click or drag files here to upload</p>
                      <p className="text-xs text-muted-foreground mt-1">PDF, DOCX, ZIP (Max 50MB)</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeModule.resources.map((res) => (
                        <div key={res.id} className="p-4 rounded-xl border bg-white flex items-center justify-between group">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/5 flex items-center justify-center">
                              <FileText className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="text-sm font-bold truncate max-w-[150px]">{res.name}</p>
                              <p className="text-[10px] text-muted-foreground uppercase">{res.size}</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => {
                            handleUpdateModule(activeModule.id, { resources: activeModule.resources.filter(r => r.id !== res.id) })
                          }}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="settings" className="space-y-6 mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <Label>Content Type</Label>
                        <Select value={activeModule.type} onValueChange={(val: any) => handleUpdateModule(selectedModuleId, { type: val })}>
                          <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="video">Video Session</SelectItem>
                            <SelectItem value="document">Technical Doc</SelectItem>
                            <SelectItem value="sandbox">Interactive Sandbox</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-4">
                        <Label>Estimated Duration (mins)</Label>
                        <Input 
                          type="number"
                          value={activeModule.duration}
                          onChange={(e) => handleUpdateModule(selectedModuleId, { duration: parseInt(e.target.value) || 0 })}
                          className="rounded-xl h-11"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-6 rounded-2xl border bg-primary/5">
                      <div className="space-y-1">
                        <Label className="text-base font-bold">Draft Mode</Label>
                        <p className="text-xs text-muted-foreground">Draft modules are hidden from students.</p>
                      </div>
                      <Switch 
                        checked={activeModule.isDraft} 
                        onCheckedChange={(val) => handleUpdateModule(selectedModuleId, { isDraft: val })} 
                      />
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </Card>
          ) : (
            <div className="flex flex-col items-center justify-center h-[500px] border-2 border-dashed rounded-3xl bg-white/50 p-8 text-center">
              <BookOpen className="h-16 w-16 text-primary/20 mb-4" />
              <h3 className="font-headline font-bold text-2xl">Select a Module</h3>
              <p className="text-muted-foreground mt-2 max-w-sm">Choose an item from the sidebar to begin editing its content and assessment pools.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
