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
  Settings,
  Paperclip,
  UploadCloud,
  X,
  Layout,
  GripVertical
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

type Module = {
  id: string
  title: string
  type: 'video' | 'document' | 'sandbox'
  description?: string
  isDraft: boolean
  duration: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  resources: Resource[]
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
      resources: [{ id: 'r1', name: 'Course Syllabus.pdf', type: 'application/pdf', size: '1.2MB' }]
    }
  ])
  
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [selectedModuleId, setSelectedModuleId] = React.useState<string | null>('1')
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleAddModule = (type: 'video' | 'document' | 'sandbox') => {
    const newModule: Module = {
      id: Math.random().toString(36).substr(2, 9),
      title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Module`,
      type,
      description: "",
      isDraft: true,
      duration: 15,
      difficulty: 'beginner',
      resources: []
    }
    setModules([...modules, newModule])
    setSelectedModuleId(newModule.id)
    toast({
      title: "Module Added",
      description: `New ${type} module created.`,
    })
  }

  const handleRemoveModule = (id: string) => {
    setModules(modules.filter(m => m.id !== id))
    if (selectedModuleId === id) setSelectedModuleId(null)
  }

  const handleUpdateModule = (id: string | null, updates: Partial<Module>) => {
    if (!id) return
    setModules(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m))
  }

  const moveModule = (index: number, direction: 'up' | 'down') => {
    const newModules = [...modules]
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= modules.length) return
    
    const temp = newModules[index]
    newModules[index] = newModules[targetIndex]
    newModules[targetIndex] = temp
    setModules(newModules)
  }

  const handleGenerateAI = async () => {
    const activeModule = modules.find(m => m.id === selectedModuleId)
    if (!activeModule) return

    setIsGenerating(true)
    try {
      const result = await generateModuleContent({
        moduleTitle: activeModule.title,
        moduleType: activeModule.type,
        keywords: "nextjs, server components, web dev",
        difficultyLevel: activeModule.difficulty
      })

      handleUpdateModule(activeModule.id, { description: result.description })
      toast({
        title: "AI Analysis Complete",
        description: "Curriculum content generated successfully.",
      })
      
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Please check your network and try again.",
        variant: "destructive"
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleFileUpload = (files: FileList | null) => {
    if (!files || !selectedModuleId) return
    
    const newResources: Resource[] = Array.from(files).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      type: file.type,
      size: `${(file.size / (1024 * 1024)).toFixed(1)}MB`
    }))

    const activeModule = modules.find(m => m.id === selectedModuleId)
    if (activeModule) {
      handleUpdateModule(selectedModuleId, { 
        resources: [...activeModule.resources, ...newResources] 
      })
      toast({
        title: "Resources Uploaded",
        description: `${newResources.length} files attached.`,
      })
    }
  }

  const handleRemoveResource = (moduleId: string, resourceId: string) => {
    const activeModule = modules.find(m => m.id === moduleId)
    if (activeModule) {
      handleUpdateModule(moduleId, {
        resources: activeModule.resources.filter(r => r.id !== resourceId)
      })
    }
  }

  const handleSave = () => {
    toast({
      title: "Course Saved",
      description: `Curriculum for "${courseInfo.title}" updated.`,
    })
  }

  const activeModule = modules.find(m => m.id === selectedModuleId)

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Top Navigation */}
      <div className="flex items-center justify-between bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-background">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full bg-white shadow-sm hover:bg-white/80">
            <Link href="/admin/courses"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div>
            <h1 className="text-2xl font-headline font-bold text-foreground">Course Builder</h1>
            <p className="text-muted-foreground text-sm flex items-center gap-2">
              <Layout className="h-4 w-4" /> {courseInfo.title}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl bg-white border-none shadow-sm">Preview</Button>
          <Button onClick={handleSave} className="rounded-xl gap-2 h-11 px-6 font-bold shadow-lg shadow-primary/20">
            <Save className="h-5 w-5" /> Save Curriculum
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Module Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-sm rounded-2xl bg-white overflow-hidden">
            <CardHeader className="pb-3 space-y-4 border-b border-background bg-primary/5">
              <div className="flex flex-row items-center justify-between">
                <CardTitle className="font-headline text-lg">Curriculum</CardTitle>
                <Badge variant="outline" className="bg-white border-primary/20 text-primary">
                  {modules.length} Components
                </Badge>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Course Details</Label>
                <Input 
                  value={courseInfo.title}
                  onChange={(e) => setCourseInfo({ ...courseInfo, title: e.target.value })}
                  className="rounded-xl h-11 text-sm font-bold border-background bg-white"
                  placeholder="Course Title"
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              <div className="space-y-2">
                {modules.map((mod, idx) => (
                  <div 
                    key={mod.id}
                    onClick={() => setSelectedModuleId(mod.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer group ${
                      selectedModuleId === mod.id 
                        ? 'border-primary bg-primary/5 shadow-sm' 
                        : 'border-background hover:border-primary/30 hover:bg-background/50'
                    }`}
                  >
                    <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-5 w-5 p-0" 
                        disabled={idx === 0}
                        onClick={(e) => { e.stopPropagation(); moveModule(idx, 'up'); }}
                      >
                        <ChevronUp className="h-3 w-3" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-5 w-5 p-0" 
                        disabled={idx === modules.length - 1}
                        onClick={(e) => { e.stopPropagation(); moveModule(idx, 'down'); }}
                      >
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                      mod.type === 'video' ? 'bg-red-50 text-red-600' :
                      mod.type === 'document' ? 'bg-blue-50 text-blue-600' :
                      'bg-green-50 text-green-600'
                    }`}>
                      {mod.type === 'video' && <Video className="h-5 w-5" />}
                      {mod.type === 'document' && <FileText className="h-5 w-5" />}
                      {mod.type === 'sandbox' && <Terminal className="h-5 w-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold truncate ${selectedModuleId === mod.id ? 'text-primary' : 'text-foreground'}`}>
                        {idx + 1}. {mod.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">{mod.type}</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive shrink-0"
                      onClick={(e) => { e.stopPropagation(); handleRemoveModule(mod.id); }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-background space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Insert Component</p>
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" className="flex-col h-20 rounded-2xl gap-2 text-[10px] font-bold border-dashed border-2" onClick={() => handleAddModule('video')}>
                    <Video className="h-5 w-5 text-red-500" /> Video
                  </Button>
                  <Button variant="outline" size="sm" className="flex-col h-20 rounded-2xl gap-2 text-[10px] font-bold border-dashed border-2" onClick={() => handleAddModule('document')}>
                    <FileText className="h-5 w-5 text-blue-500" /> Doc
                  </Button>
                  <Button variant="outline" size="sm" className="flex-col h-20 rounded-2xl gap-2 text-[10px] font-bold border-dashed border-2" onClick={() => handleAddModule('sandbox')}>
                    <Terminal className="h-5 w-5 text-green-500" /> Sandbox
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content Editor Area */}
        <div className="lg:col-span-8 space-y-6">
          {selectedModuleId ? (
            <Card className="border-none shadow-sm rounded-2xl bg-white min-h-[600px] overflow-hidden">
              <CardHeader className="border-b border-background flex flex-row items-center justify-between bg-white/50 p-6">
                <div className="flex items-center gap-4">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
                    activeModule?.type === 'video' ? 'bg-red-50 text-red-600' :
                    activeModule?.type === 'document' ? 'bg-blue-50 text-blue-600' :
                    'bg-green-50 text-green-600'
                  }`}>
                    {activeModule?.type === 'video' && <Video className="h-6 w-6" />}
                    {activeModule?.type === 'document' && <FileText className="h-6 w-6" />}
                    {activeModule?.type === 'sandbox' && <Terminal className="h-6 w-6" />}
                  </div>
                  <div>
                    <CardTitle className="font-headline text-xl">{activeModule?.title}</CardTitle>
                    <CardDescription className="uppercase text-[10px] tracking-widest font-bold text-primary">{activeModule?.type} Component</CardDescription>
                  </div>
                </div>
                <Button 
                  onClick={handleGenerateAI} 
                  disabled={isGenerating}
                  className="rounded-2xl bg-primary text-white font-bold h-11 gap-2 shadow-lg shadow-primary/10"
                >
                  {isGenerating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                  AI Optimizer
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Tabs defaultValue="content" className="w-full">
                  <TabsList className="w-full justify-start bg-background/30 p-1 h-14 px-6 border-b border-background rounded-none">
                    <TabsTrigger value="content" className="rounded-xl px-8 h-10 data-[state=active]:bg-white data-[state=active]:shadow-sm">Content</TabsTrigger>
                    <TabsTrigger value="settings" className="rounded-xl px-8 h-10 data-[state=active]:bg-white data-[state=active]:shadow-sm">Settings</TabsTrigger>
                    <TabsTrigger value="resources" className="rounded-xl px-8 h-10 data-[state=active]:bg-white data-[state=active]:shadow-sm">Resources</TabsTrigger>
                  </TabsList>
                  
                  <div className="p-8">
                    <TabsContent value="content" className="space-y-8 mt-0">
                      <div className="space-y-3">
                        <Label className="font-headline font-bold text-foreground text-lg">Module Heading</Label>
                        <Input 
                          value={activeModule?.title || ""} 
                          onChange={(e) => handleUpdateModule(selectedModuleId, { title: e.target.value })}
                          className="rounded-xl border-background bg-background/20 focus:bg-white transition-all h-14 text-lg font-medium px-5"
                          placeholder="e.g. Master the Basics"
                        />
                      </div>
                      
                      <div className="space-y-3">
                        <Label className="font-headline font-bold text-foreground text-lg">Detailed Description</Label>
                        <Textarea 
                          className="min-h-[250px] p-6 rounded-2xl border-background bg-background/20 focus:bg-white transition-all font-body text-lg leading-relaxed"
                          placeholder="What should students know after this module?"
                          value={activeModule?.description || ""}
                          onChange={(e) => handleUpdateModule(selectedModuleId, { description: e.target.value })}
                          readOnly={isGenerating}
                        />
                      </div>

                      {activeModule?.type === 'video' && (
                        <div className="space-y-3 p-6 rounded-2xl bg-red-50/50 border border-red-100">
                          <Label className="font-headline font-bold text-red-800">Video Integration URL</Label>
                          <Input placeholder="https://youtube.com/watch?v=..." className="rounded-xl h-12 bg-white" />
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="settings" className="space-y-8 mt-0">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                          <div className="flex items-center justify-between p-5 rounded-2xl bg-background/20 border border-background">
                            <div className="space-y-1">
                              <Label className="font-headline font-bold text-base">Visibility Status</Label>
                              <p className="text-xs text-muted-foreground">Keep as draft while editing</p>
                            </div>
                            <Switch 
                              checked={activeModule?.isDraft} 
                              onCheckedChange={(val) => handleUpdateModule(selectedModuleId, { isDraft: val })}
                            />
                          </div>
                          
                          <div className="space-y-3">
                            <Label className="font-headline font-bold">Duration (min)</Label>
                            <Input 
                              type="number" 
                              value={activeModule?.duration} 
                              onChange={(e) => handleUpdateModule(selectedModuleId, { duration: parseInt(e.target.value) || 0 })}
                              className="rounded-xl h-12 bg-background/20 border-none px-4"
                            />
                          </div>
                        </div>

                        <div className="space-y-6">
                          <div className="space-y-3">
                            <Label className="font-headline font-bold">Complexity Level</Label>
                            <Select 
                              value={activeModule?.difficulty} 
                              onValueChange={(val: any) => handleUpdateModule(selectedModuleId, { difficulty: val })}
                            >
                              <SelectTrigger className="rounded-xl h-12 bg-background/20 border-none px-4">
                                <SelectValue placeholder="Target proficiency" />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                <SelectItem value="beginner">Entry Level</SelectItem>
                                <SelectItem value="intermediate">Intermediate</SelectItem>
                                <SelectItem value="advanced">Expert Session</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="resources" className="space-y-8 mt-0">
                      <input 
                        type="file" 
                        multiple 
                        className="hidden" 
                        ref={fileInputRef} 
                        onChange={(e) => handleFileUpload(e.target.files)}
                      />
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => {
                          e.preventDefault()
                          e.currentTarget.classList.add('bg-primary/5', 'border-primary/50')
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault()
                          e.currentTarget.classList.remove('bg-primary/5', 'border-primary/50')
                        }}
                        onDrop={(e) => {
                          e.preventDefault()
                          e.currentTarget.classList.remove('bg-primary/5', 'border-primary/50')
                          handleFileUpload(e.dataTransfer.files)
                        }}
                        className="border-2 border-dashed border-muted rounded-3xl p-12 text-center bg-background/10 hover:bg-background/20 hover:border-primary transition-all cursor-pointer group"
                      >
                        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform">
                          <UploadCloud className="h-8 w-8 text-primary" />
                        </div>
                        <h4 className="font-headline font-bold text-xl">Upload Training Materials</h4>
                        <p className="text-sm text-muted-foreground mt-2">Click to browse or drop PDF, Zip, or Doc files here</p>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2 px-1">
                          <Paperclip className="h-3 w-3" /> Attached Assets ({activeModule?.resources.length || 0})
                        </h4>
                        {activeModule?.resources && activeModule.resources.length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {activeModule.resources.map((res) => (
                              <div key={res.id} className="flex items-center justify-between p-4 rounded-2xl border bg-white shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-4 overflow-hidden">
                                  <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center shrink-0">
                                    <FileText className="h-5 w-5 text-primary" />
                                  </div>
                                  <div className="overflow-hidden">
                                    <p className="text-sm font-bold truncate leading-none mb-1">{res.name}</p>
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">{res.size}</p>
                                  </div>
                                </div>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-9 w-9 text-muted-foreground hover:text-destructive rounded-full"
                                  onClick={() => handleRemoveResource(activeModule.id, res.id)}
                                >
                                  <X className="h-5 w-5" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="py-12 text-center bg-muted/5 rounded-3xl border border-dashed border-muted">
                            <p className="text-sm text-muted-foreground italic">No assets linked to this module yet.</p>
                          </div>
                        )}
                      </div>
                    </TabsContent>
                  </div>
                </Tabs>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col items-center justify-center h-[650px] border-2 border-dashed border-border rounded-3xl bg-white/50 p-8 text-center animate-in fade-in duration-700">
              <div className="h-24 w-24 rounded-full bg-primary/5 flex items-center justify-center text-primary/30 mb-6">
                <BookOpen className="h-12 w-12" />
              </div>
              <h3 className="font-headline font-bold text-2xl mb-3">Workspace Empty</h3>
              <p className="text-muted-foreground max-w-sm mb-8 leading-relaxed">Select a curriculum module from the left or create a new component to start designing your educational experience.</p>
              <div className="flex gap-4">
                <Button variant="outline" className="rounded-2xl h-12 px-8 border-2 font-bold" onClick={() => handleAddModule('video')}>Add Video</Button>
                <Button className="rounded-2xl h-12 px-8 font-bold" onClick={() => handleAddModule('sandbox')}>Build Sandbox</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
