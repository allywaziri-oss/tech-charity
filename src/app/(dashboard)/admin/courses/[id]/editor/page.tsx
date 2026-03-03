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
  Layout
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
    title: "Next.js 15 for Beginners",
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
    },
    { 
      id: '2', 
      title: 'Curriculum Foundations', 
      type: 'document', 
      description: "Deep dive into the core concepts.", 
      isDraft: true, 
      duration: 25,
      difficulty: 'beginner',
      resources: []
    },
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
  }

  const handleRemoveModule = (id: string) => {
    setModules(modules.filter(m => m.id !== id))
    if (selectedModuleId === id) setSelectedModuleId(null)
  }

  const handleUpdateModule = (id: string, updates: Partial<Module>) => {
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
        keywords: "nextjs, server components, hooks, web development",
        difficultyLevel: activeModule.difficulty
      })

      handleUpdateModule(activeModule.id, { description: result.description })
      toast({
        title: "AI Suggestion Generated",
        description: "Review and apply the generated content below.",
      })
      
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Could not generate content at this time.",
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
        title: "Files Uploaded",
        description: `Successfully added ${newResources.length} resource(s).`,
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
      title: "Changes Saved",
      description: "Your course curriculum has been updated successfully.",
    })
  }

  const activeModule = modules.find(m => m.id === selectedModuleId)

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full">
            <Link href="/admin/courses"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground">Course Builder</h1>
            <p className="text-muted-foreground italic flex items-center gap-2">
              <Layout className="h-4 w-4" /> {courseInfo.title}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl bg-white border-none shadow-sm">Preview</Button>
          <Button onClick={handleSave} className="rounded-xl gap-2 h-11 px-6 font-bold">
            <Save className="h-5 w-5" /> Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Module Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-sm rounded-xl bg-white">
            <CardHeader className="pb-3 space-y-4">
              <div className="flex flex-row items-center justify-between">
                <CardTitle className="font-headline text-lg">Curriculum Structure</CardTitle>
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                  {modules.length} Modules
                </Badge>
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase font-bold tracking-widest text-muted-foreground">Main Course Title</Label>
                <Input 
                  value={courseInfo.title}
                  onChange={(e) => setCourseInfo({ ...courseInfo, title: e.target.value })}
                  className="rounded-lg h-10 text-sm font-bold border-background bg-background/30"
                  placeholder="Enter course name..."
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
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
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                      mod.type === 'video' ? 'bg-red-100 text-red-600' :
                      mod.type === 'document' ? 'bg-blue-100 text-blue-600' :
                      'bg-green-100 text-green-600'
                    }`}>
                      {mod.type === 'video' && <Video className="h-4 w-4" />}
                      {mod.type === 'document' && <FileText className="h-4 w-4" />}
                      {mod.type === 'sandbox' && <Terminal className="h-4 w-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold truncate ${selectedModuleId === mod.id ? 'text-primary' : 'text-foreground'}`}>
                        {idx + 1}. {mod.title}
                      </p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive shrink-0"
                      onClick={(e) => { e.stopPropagation(); handleRemoveModule(mod.id); }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-background flex flex-col gap-2">
                <p className="text-xs font-headline font-bold uppercase tracking-wider text-muted-foreground mb-1">Add New Component</p>
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" className="flex-col h-16 rounded-xl gap-1 text-[10px]" onClick={() => handleAddModule('video')}>
                    <Video className="h-4 w-4 text-red-500" /> Video
                  </Button>
                  <Button variant="outline" size="sm" className="flex-col h-16 rounded-xl gap-1 text-[10px]" onClick={() => handleAddModule('document')}>
                    <FileText className="h-4 w-4 text-blue-500" /> Doc
                  </Button>
                  <Button variant="outline" size="sm" className="flex-col h-16 rounded-xl gap-1 text-[10px]" onClick={() => handleAddModule('sandbox')}>
                    <Terminal className="h-4 w-4 text-green-500" /> Sandbox
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content Editor Area */}
        <div className="lg:col-span-8 space-y-6">
          {selectedModuleId ? (
            <Card className="border-none shadow-sm rounded-xl bg-white min-h-[600px]">
              <CardHeader className="border-b border-background flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                    activeModule?.type === 'video' ? 'bg-red-100 text-red-600' :
                    activeModule?.type === 'document' ? 'bg-blue-100 text-blue-600' :
                    'bg-green-100 text-green-600'
                  }`}>
                    {activeModule?.type === 'video' && <Video className="h-5 w-5" />}
                    {activeModule?.type === 'document' && <FileText className="h-5 w-5" />}
                    {activeModule?.type === 'sandbox' && <Terminal className="h-5 w-5" />}
                  </div>
                  <div>
                    <CardTitle className="font-headline">{activeModule?.title}</CardTitle>
                    <CardDescription className="uppercase text-[10px] tracking-widest font-bold text-muted-foreground">{activeModule?.type} Module</CardDescription>
                  </div>
                </div>
                <Button 
                  onClick={handleGenerateAI} 
                  disabled={isGenerating}
                  className="rounded-full bg-primary/10 hover:bg-primary/20 text-primary border-none shadow-none font-bold gap-2"
                >
                  {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  Generate Content
                </Button>
              </CardHeader>
              <CardContent className="p-6">
                <Tabs defaultValue="content" className="w-full">
                  <TabsList className="w-full justify-start bg-background/50 p-1 rounded-xl mb-6">
                    <TabsTrigger value="content" className="rounded-lg px-6">Content</TabsTrigger>
                    <TabsTrigger value="settings" className="rounded-lg px-6">Settings</TabsTrigger>
                    <TabsTrigger value="resources" className="rounded-lg px-6">Resources</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="content" className="space-y-6">
                    <div className="space-y-2">
                      <Label className="font-headline font-bold text-foreground">Module Title</Label>
                      <Input 
                        value={activeModule?.title || ""} 
                        onChange={(e) => handleUpdateModule(selectedModuleId, { title: e.target.value })}
                        className="rounded-xl border-background bg-background/30 focus:bg-white transition-all h-12"
                        placeholder="e.g. Setting up your workspace"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="font-headline font-bold text-foreground">Content Description</Label>
                      <Textarea 
                        className="min-h-[200px] p-4 rounded-xl border-background bg-background/30 focus:bg-white transition-all font-body text-lg"
                        placeholder="Explain what learners will experience in this module..."
                        value={activeModule?.description || ""}
                        onChange={(e) => handleUpdateModule(selectedModuleId, { description: e.target.value })}
                        readOnly={isGenerating}
                      />
                    </div>

                    {activeModule?.type === 'video' && (
                      <div className="space-y-2">
                        <Label className="font-headline font-bold text-foreground">Video Provider URL</Label>
                        <Input placeholder="https://vimeo.com/..." className="rounded-xl h-12" />
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="settings" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 rounded-xl bg-background/30 border border-background">
                          <div className="space-y-0.5">
                            <Label className="font-headline font-bold">Draft Status</Label>
                            <p className="text-xs text-muted-foreground">Keep module hidden from students</p>
                          </div>
                          <Switch 
                            checked={activeModule?.isDraft} 
                            onCheckedChange={(val) => handleUpdateModule(selectedModuleId, { isDraft: val })}
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label className="font-headline font-bold">Estimated Duration (min)</Label>
                          <Input 
                            type="number" 
                            value={activeModule?.duration} 
                            onChange={(e) => handleUpdateModule(selectedModuleId, { duration: parseInt(e.target.value) || 0 })}
                            className="rounded-xl h-11 bg-background/30 border-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="font-headline font-bold">Recommended Difficulty</Label>
                          <Select 
                            value={activeModule?.difficulty} 
                            onValueChange={(val: any) => handleUpdateModule(selectedModuleId, { difficulty: val })}
                          >
                            <SelectTrigger className="rounded-xl h-11 bg-background/30 border-none">
                              <SelectValue placeholder="Select level" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl">
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="resources" className="space-y-6">
                    <input 
                      type="file" 
                      multiple 
                      className="hidden" 
                      ref={fileInputRef} 
                      onChange={(e) => handleFileUpload(e.target.files)}
                    />
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleFileUpload(e.dataTransfer.files);
                      }}
                      className="border-2 border-dashed border-muted rounded-2xl p-8 text-center bg-background/20 hover:bg-background/40 hover:border-primary/50 transition-all cursor-pointer group"
                    >
                      <div className="h-12 w-12 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                        <UploadCloud className="h-6 w-6 text-primary" />
                      </div>
                      <h4 className="font-headline font-bold text-lg">Browse or Drag Files</h4>
                      <p className="text-sm text-muted-foreground mt-1">Upload PDF, Zip, or Doc files (Max 50MB)</p>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                        <Paperclip className="h-3 w-3" /> Attached Resources
                      </h4>
                      {activeModule?.resources && activeModule.resources.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {activeModule.resources.map((res) => (
                            <div key={res.id} className="flex items-center justify-between p-3 rounded-xl border bg-white shadow-sm">
                              <div className="flex items-center gap-3 overflow-hidden">
                                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                  <FileText className="h-4 w-4 text-primary" />
                                </div>
                                <div className="overflow-hidden">
                                  <p className="text-sm font-bold truncate">{res.name}</p>
                                  <p className="text-[10px] text-muted-foreground uppercase font-bold">{res.size}</p>
                                </div>
                              </div>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                onClick={() => handleRemoveResource(activeModule.id, res.id)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="py-8 text-center bg-muted/10 rounded-xl border border-dashed">
                          <p className="text-sm text-muted-foreground italic">No resources attached to this module yet.</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col items-center justify-center h-[600px] border-2 border-dashed border-border rounded-xl bg-background/20 p-8 text-center">
              <div className="h-16 w-16 rounded-full bg-primary/5 flex items-center justify-center text-primary/40 mb-4">
                <BookOpen className="h-8 w-8" />
              </div>
              <h3 className="font-headline font-bold text-xl mb-2 text-muted-foreground">No Module Selected</h3>
              <p className="text-muted-foreground max-w-xs mb-6">Select a module from the curriculum structure or create a new one to begin editing.</p>
              <div className="flex gap-3">
                <Button variant="outline" className="rounded-xl" onClick={() => handleAddModule('video')}>Add Video</Button>
                <Button variant="outline" className="rounded-xl" onClick={() => handleAddModule('sandbox')}>Add Sandbox</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
