"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Plus, 
  Video, 
  FileText, 
  Terminal, 
  GripVertical, 
  Sparkles, 
  Save, 
  ArrowLeft,
  X,
  Loader2,
  Trash2,
  BookOpen
} from "lucide-react"
import Link from "next/link"
import { generateModuleContent } from "@/ai/flows/admin-content-generation-flow"
import { toast } from "@/hooks/use-toast"

type Module = {
  id: string
  title: string
  type: 'video' | 'document' | 'sandbox'
  description?: string
}

export default function CourseModuleEditor() {
  const [modules, setModules] = React.useState<Module[]>([
    { id: '1', title: 'Welcome to the Course', type: 'video', description: "Getting started with our mission." },
    { id: '2', title: 'Curriculum Foundations', type: 'document', description: "Deep dive into the core concepts." },
  ])
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [selectedModuleId, setSelectedModuleId] = React.useState<string | null>('1')

  const handleAddModule = (type: 'video' | 'document' | 'sandbox') => {
    const newModule: Module = {
      id: Math.random().toString(36).substr(2, 9),
      title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Module`,
      type,
      description: ""
    }
    setModules([...modules, newModule])
    setSelectedModuleId(newModule.id)
  }

  const handleRemoveModule = (id: string) => {
    setModules(modules.filter(m => m.id !== id))
    if (selectedModuleId === id) setSelectedModuleId(null)
  }

  const handleUpdateDescription = (val: string) => {
    if (!selectedModuleId) return
    setModules(modules.map(m => m.id === selectedModuleId ? { ...m, description: val } : m))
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
        difficultyLevel: "intermediate"
      })

      handleUpdateDescription(result.description)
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

  const handleSave = () => {
    toast({
      title: "Changes Saved",
      description: "Your course curriculum has been updated successfully.",
    })
  }

  const activeModule = modules.find(m => m.id === selectedModuleId)

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full">
            <Link href="/admin/courses"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground">Course Builder</h1>
            <p className="text-muted-foreground">Designing: Next.js 15 for Beginners</p>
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
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="font-headline text-lg">Curriculum Structure</CardTitle>
              <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                {modules.length} Modules
              </Badge>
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
                    <GripVertical className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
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
                      className="h-7 w-7 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
                      onClick={(e) => { e.stopPropagation(); handleRemoveModule(mod.id); }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-background flex flex-col gap-2">
                <p className="text-xs font-headline font-bold uppercase tracking-wider text-muted-foreground mb-1">Add New Module</p>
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
                  Generate with AI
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
                        onChange={(e) => setModules(modules.map(m => m.id === selectedModuleId ? { ...m, title: e.target.value } : m))}
                        className="rounded-xl border-background bg-background/30 focus:bg-white transition-all h-12"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="font-headline font-bold text-foreground">Content Description</Label>
                      <textarea 
                        className="w-full min-h-[200px] p-4 rounded-xl border border-background bg-background/30 focus:bg-white transition-all outline-none focus:ring-1 focus:ring-primary font-body text-lg"
                        placeholder="Explain what learners will experience in this module..."
                        value={activeModule?.description || ""}
                        onChange={(e) => handleUpdateDescription(e.target.value)}
                        readOnly={isGenerating}
                      />
                    </div>

                    {activeModule?.type === 'video' && (
                      <div className="space-y-2">
                        <Label className="font-headline font-bold text-foreground">Video Provider URL</Label>
                        <Input placeholder="https://vimeo.com/..." className="rounded-xl h-12" />
                      </div>
                    )}

                    {activeModule?.type === 'sandbox' && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="font-headline font-bold text-foreground">Sandbox Language</Label>
                          <Input placeholder="TypeScript, Python..." className="rounded-xl h-12" />
                        </div>
                        <div className="space-y-2">
                          <Label className="font-headline font-bold text-foreground">Timer (minutes)</Label>
                          <Input type="number" placeholder="20" className="rounded-xl h-12" />
                        </div>
                      </div>
                    )}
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
