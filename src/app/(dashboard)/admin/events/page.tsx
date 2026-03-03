
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Video, 
  Users, 
  Clock, 
  Search,
  MoreVertical,
  Link as LinkIcon,
  Monitor,
  Settings2,
  Trash2,
  PlayCircle,
  Radio,
  Bell,
  X,
  Loader2,
  Zap,
  Globe
} from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { useFirestore, useUser, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError } from "@/firebase"
import { collection, doc, setDoc, query, orderBy, deleteDoc } from "firebase/firestore"
import { toast } from "@/hooks/use-toast"

export default function AdminEvents() {
  const db = useFirestore()
  const { user } = useUser()
  const [date, setDate] = React.useState<Date | undefined>(new Date())
  const [activeTab, setActiveTab] = React.useState("schedule")
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  
  // Form State
  const [newSession, setNewSession] = React.useState({
    name: "",
    description: "",
    videoUrl: "",
  })

  // Fetch real sessions from Firestore
  const sessionsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(db, "live_sessions"),
      orderBy("playback.lastUpdated", "desc")
    );
  }, [db, user])
  const { data: sessions, isLoading } = useCollection(sessionsQuery)

  const handleCreateSession = async () => {
    if (!newSession.name || !newSession.videoUrl || !user) {
      toast({ title: "Validation Error", description: "Title and Video URL are required.", variant: "destructive" })
      return
    }

    setIsSubmitting(true)
    const sessionId = doc(collection(db, "live_sessions")).id
    const sessionRef = doc(db, "live_sessions", sessionId)

    const payload = {
      id: sessionId,
      name: newSession.name,
      description: newSession.description,
      status: "live",
      instructorId: user.uid,
      videoUrl: newSession.videoUrl,
      playback: {
        isPlaying: false,
        currentTime: 0,
        lastUpdated: new Date().toISOString()
      },
      controls: {
        isChatDisabled: false,
        isMicDisabled: false,
        isCamDisabled: false
      }
    }

    setDoc(sessionRef, payload)
      .then(() => {
        toast({ title: "Stream Scheduled", description: "The session has been added to the broadcast hub." })
        setIsCreateModalOpen(false)
        setNewSession({ name: "", description: "", videoUrl: "" })
      })
      .catch((err) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: sessionRef.path,
          operation: 'create',
          requestResourceData: payload
        }))
      })
      .finally(() => setIsSubmitting(false))
  }

  const handleDeleteSession = (id: string) => {
    const docRef = doc(db, "live_sessions", id)
    deleteDoc(docRef).catch(err => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'delete'
      }))
    })
    toast({ title: "Session Removed", description: "The broadcast has been deleted." })
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1 text-left">
          <h1 className="text-3xl lg:text-4xl font-headline font-bold text-foreground tracking-tight text-left">Broadcast Command Center</h1>
          <p className="text-muted-foreground text-base font-medium text-left">Real-time global monitoring and resource scheduling.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl h-12 border-slate-200 shadow-sm bg-white hover:bg-slate-50 font-bold">
            <CalendarIcon className="h-4 w-4 mr-2" /> Global Calendar
          </Button>
          <Button onClick={() => setIsCreateModalOpen(true)} className="rounded-xl gap-2 h-12 px-8 font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform">
            <Plus className="h-5 w-5" /> Schedule Stream
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left Column: Schedule Management */}
        <div className="lg:col-span-8 space-y-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6 text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <TabsList className="bg-white/50 border p-1 rounded-2xl h-14 w-full sm:w-auto shadow-sm backdrop-blur-sm">
                <TabsTrigger value="schedule" className="rounded-xl px-8 font-bold text-sm h-12">Active Streams</TabsTrigger>
                <TabsTrigger value="monitor" className="rounded-xl px-8 font-bold text-sm h-12">Network Health</TabsTrigger>
                <TabsTrigger value="archives" className="rounded-xl px-8 font-bold text-sm h-12">Archives</TabsTrigger>
              </TabsList>
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search sessions..." className="pl-11 h-14 rounded-2xl bg-white border-none shadow-sm" />
              </div>
            </div>

            <TabsContent value="schedule" className="mt-0 space-y-6">
              {isLoading || !user ? (
                <div className="py-20 flex flex-col items-center justify-center text-muted-foreground space-y-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="font-medium">Synchronizing broadcast data...</p>
                </div>
              ) : sessions?.length === 0 ? (
                <Card className="border-dashed border-2 p-12 text-center rounded-[32px] bg-slate-50/50">
                   <Video className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                   <p className="text-slate-500 font-bold">No streams scheduled.</p>
                   <Button variant="link" onClick={() => setIsCreateModalOpen(true)} className="text-primary font-bold">Create your first broadcast</Button>
                </Card>
              ) : (
                sessions?.map((event: any) => (
                  <Card key={event.id} className="border-none shadow-sm rounded-[32px] bg-white overflow-hidden group hover:shadow-md transition-all border border-slate-50">
                    <div className="flex flex-col sm:flex-row">
                      <div className={cn(
                        "w-full sm:w-36 flex flex-col items-center justify-center p-8 shrink-0 transition-colors",
                        event.status === "live" ? "bg-destructive text-white" : "bg-slate-50 text-slate-400 group-hover:bg-slate-100"
                      )}>
                        {event.status === "live" ? (
                          <Radio className="h-10 w-10 mb-2 animate-pulse" />
                        ) : (
                          <CalendarIcon className="h-10 w-10 mb-2" />
                        )}
                        <span className="text-3xl font-headline font-bold leading-none">{format(new Date(event.playback?.lastUpdated || Date.now()), 'dd')}</span>
                        <span className="text-[10px] uppercase font-bold tracking-[0.2em] mt-1.5">{format(new Date(event.playback?.lastUpdated || Date.now()), 'MMM')}</span>
                      </div>
                      
                      <CardContent className="flex-1 p-6 sm:p-8 flex flex-col xl:flex-row gap-6 items-start xl:items-center">
                        <div className="flex-1 space-y-3 min-w-0 text-left">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary" className="bg-primary/5 text-primary border-none text-[9px] font-bold uppercase tracking-wider h-6 px-3">
                              Broadcast
                            </Badge>
                            {event.status === "live" && (
                              <Badge className="bg-destructive/10 text-destructive border-none text-[9px] font-bold uppercase tracking-wider h-6 px-3">
                                Active
                              </Badge>
                            )}
                          </div>
                          <h3 className="text-xl sm:text-2xl font-headline font-bold text-foreground leading-tight group-hover:text-primary transition-colors truncate">{event.name}</h3>
                          <div className="flex flex-wrap items-center gap-6 text-xs text-muted-foreground font-medium">
                            <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> {format(new Date(event.playback?.lastUpdated || Date.now()), 'h:mm a')}</span>
                            <span className="flex items-center gap-2"><LinkIcon className="h-4 w-4 text-primary" /> Synchronized Feed</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 w-full sm:w-auto pt-2 xl:pt-0">
                          {event.status === "live" ? (
                            <Button className="rounded-2xl bg-destructive hover:bg-destructive/90 text-white font-bold h-12 px-8 flex-1 sm:flex-none gap-2 shadow-lg">
                              <Monitor className="h-4 w-4" /> Monitor
                            </Button>
                          ) : (
                            <Button variant="outline" className="rounded-2xl font-bold h-12 px-8 flex-1 sm:flex-none border-slate-200 hover:bg-slate-50">
                              Configure
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-slate-50 hover:bg-slate-100"><MoreVertical className="h-5 w-5" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-2xl p-2 min-w-[180px] shadow-2xl border-none">
                              <DropdownMenuItem className="rounded-xl gap-2 h-10 font-bold"><PlayCircle className="h-4 w-4 text-primary" /> Quick Launch</DropdownMenuItem>
                              <DropdownMenuItem className="rounded-xl gap-2 h-10 font-bold"><Settings2 className="h-4 w-4" /> Settings</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDeleteSession(event.id)} className="rounded-xl gap-2 h-10 font-bold text-destructive"><Trash2 className="h-4 w-4" /> Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column: command center monitoring */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="border-none shadow-xl rounded-[40px] bg-white overflow-hidden border border-slate-100 text-left">
            <CardHeader className="bg-slate-900 text-white p-8">
              <div className="flex items-center justify-between mb-2">
                <Badge className="bg-primary text-white border-none text-[9px] font-bold px-3">NETWORK STATUS</Badge>
                <Bell className="h-4 w-4 text-white/40" />
              </div>
              <CardTitle className="text-2xl font-headline font-bold text-left">Health Monitor</CardTitle>
              <CardDescription className="text-white/40 font-medium text-left">Global streaming integrity.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  <span>Resource Distribution</span>
                  <span className="text-primary">98% Efficient</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: '98%' }} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-center p-4 rounded-3xl border border-slate-100 bg-slate-50/50">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="p-0 border-none shadow-none"
                  />
                </div>
              </div>
              
              <div className="space-y-3">
                 <div className="bg-slate-50/50 rounded-2xl p-4 border flex items-center gap-4 group hover:bg-white hover:shadow-md transition-all cursor-pointer">
                    <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Zap className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold">Latency Optimizer</p>
                      <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">Active: Singapore-1</p>
                    </div>
                 </div>
                 <div className="bg-slate-50/50 rounded-2xl p-4 border flex items-center gap-4 group hover:bg-white hover:shadow-md transition-all cursor-pointer">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Globe className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold">RTMP Endpoints</p>
                      <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">Status: Broadcasting</p>
                    </div>
                 </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create Stream Dialog */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-xl rounded-[40px] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-10 bg-slate-900 text-white relative text-left">
            <DialogTitle className="text-3xl font-headline font-bold text-left">Schedule Broadcast</DialogTitle>
            <DialogDescription className="text-white/40 mt-2 text-left">Initialize a new synchronized session.</DialogDescription>
            <Button variant="ghost" size="icon" onClick={() => setIsCreateModalOpen(false)} className="absolute right-6 top-6 text-white/40 hover:text-white rounded-full">
              <X className="h-6 w-6" />
            </Button>
          </DialogHeader>

          <div className="p-10 space-y-8 text-left">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Session Title</Label>
                <Input 
                  placeholder="e.g., UI Design Workshop" 
                  value={newSession.name}
                  onChange={(e) => setNewSession({...newSession, name: e.target.value})}
                  className="h-14 rounded-2xl bg-slate-50 border-none font-bold text-lg px-6"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Video Source URL</Label>
                <div className="relative">
                  <LinkIcon className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input 
                    placeholder="YouTube, Vimeo, or MP4 link..." 
                    value={newSession.videoUrl}
                    onChange={(e) => setNewSession({...newSession, videoUrl: e.target.value})}
                    className="h-14 rounded-2xl bg-slate-50 border-none pl-14 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Description (Optional)</Label>
                <Textarea 
                  placeholder="What is this session about?" 
                  value={newSession.description}
                  onChange={(e) => setNewSession({...newSession, description: e.target.value})}
                  className="rounded-2xl bg-slate-50 border-none min-h-[120px] p-6 text-sm"
                />
              </div>
            </div>

            <DialogFooter className="flex-row gap-4">
              <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)} className="h-14 rounded-2xl font-bold flex-1">Cancel</Button>
              <Button onClick={handleCreateSession} disabled={isSubmitting} className="h-14 rounded-2xl font-bold flex-[2] gap-2 shadow-lg shadow-primary/20">
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <PlayCircle className="h-5 w-5" />} Initialize Hub
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
