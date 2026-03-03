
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
  const { user, isUserLoading } = useUser()
  const [date, setDate] = React.useState<Date | undefined>(new Date())
  const [activeTab, setActiveTab] = React.useState("schedule")
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  
  const [newSession, setNewSession] = React.useState({
    name: "",
    description: "",
    videoUrl: "",
  })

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
    <div className="space-y-6 lg:space-y-10 animate-in fade-in duration-500 pb-24 text-left px-2 sm:px-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl lg:text-4xl font-headline font-bold text-foreground tracking-tight">Broadcast Center</h1>
          <p className="text-muted-foreground text-sm font-medium">Global stream monitoring and resource scheduling.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsCreateModalOpen(true)} className="rounded-xl gap-2 h-12 px-6 font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform">
            <Plus className="h-5 w-5" /> Schedule Stream
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <TabsList className="bg-white/50 border p-1 rounded-2xl h-12 w-full sm:w-auto shadow-sm backdrop-blur-sm shrink-0">
                <TabsTrigger value="schedule" className="rounded-xl px-6 font-bold text-xs h-10">Active Streams</TabsTrigger>
                <TabsTrigger value="monitor" className="rounded-xl px-6 font-bold text-xs h-10">Network</TabsTrigger>
              </TabsList>
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search..." className="pl-11 h-12 rounded-2xl bg-white border-none shadow-sm" />
              </div>
            </div>

            <TabsContent value="schedule" className="mt-0 space-y-4">
              {isLoading || isUserLoading ? (
                <div className="py-20 flex flex-col items-center justify-center text-muted-foreground space-y-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="font-medium">Synchronizing...</p>
                </div>
              ) : sessions?.length === 0 ? (
                <Card className="border-dashed border-2 p-12 text-center rounded-[32px] bg-slate-50/50">
                   <Video className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                   <p className="text-slate-500 font-bold">No streams scheduled.</p>
                   <Button variant="link" onClick={() => setIsCreateModalOpen(true)} className="text-primary font-bold">Create first broadcast</Button>
                </Card>
              ) : (
                <div className="flex sm:flex-col gap-4 overflow-x-auto sm:overflow-x-visible pb-4 sm:pb-0 scrollbar-hide snap-x snap-mandatory">
                  {sessions?.map((event: any) => (
                    <Card key={event.id} className="min-w-[85vw] sm:min-w-0 snap-center border-none shadow-sm rounded-[24px] bg-white overflow-hidden group hover:shadow-md transition-all border border-slate-50">
                      <div className="flex flex-col sm:flex-row">
                        <div className={cn(
                          "w-full sm:w-28 flex flex-col items-center justify-center p-6 shrink-0 transition-colors",
                          event.status === "live" ? "bg-destructive text-white" : "bg-slate-50 text-slate-400 group-hover:bg-slate-100"
                        )}>
                          {event.status === "live" ? <Radio className="h-8 w-8 mb-2 animate-pulse" /> : <CalendarIcon className="h-8 w-8 mb-2" />}
                          <span className="text-2xl font-headline font-bold leading-none">{format(new Date(event.playback?.lastUpdated || Date.now()), 'dd')}</span>
                          <span className="text-[10px] uppercase font-bold tracking-widest mt-1">{format(new Date(event.playback?.lastUpdated || Date.now()), 'MMM')}</span>
                        </div>
                        
                        <CardContent className="flex-1 p-6 flex flex-col xl:flex-row gap-4 items-start xl:items-center">
                          <div className="flex-1 space-y-2 min-w-0">
                            <h3 className="text-lg font-headline font-bold text-foreground leading-tight group-hover:text-primary transition-colors truncate">{event.name}</h3>
                            <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-primary" /> {format(new Date(event.playback?.lastUpdated || Date.now()), 'h:mm a')}</span>
                              <span className="flex items-center gap-1.5"><LinkIcon className="h-3.5 w-3.5 text-primary" /> Feed Ready</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 pt-2 xl:pt-0">
                            <Button size="sm" variant={event.status === "live" ? "destructive" : "outline"} className="rounded-xl font-bold h-10 px-6">
                              {event.status === "live" ? "Monitor" : "Setup"}
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl bg-slate-50"><MoreVertical className="h-4 w-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="rounded-xl">
                                <DropdownMenuItem onClick={() => handleDeleteSession(event.id)} className="text-destructive font-bold"><Trash2 className="h-4 w-4 mr-2" /> Delete</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </CardContent>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-xl rounded-[32px] bg-white overflow-hidden border border-slate-100">
            <CardHeader className="bg-slate-900 text-white p-6">
              <Badge className="bg-primary text-white border-none text-[8px] font-bold px-2 w-fit mb-2">STATUS</Badge>
              <CardTitle className="text-lg font-headline font-bold">Health Monitor</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-6">
                <Calendar mode="single" selected={date} onSelect={setDate} className="p-0 border-none shadow-none" />
                <div className="space-y-3">
                   <div className="bg-slate-50 p-4 rounded-2xl border flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center"><Zap className="h-4 w-4" /></div>
                      <div>
                        <p className="text-xs font-bold">Latency</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold">24ms (Optimal)</p>
                      </div>
                   </div>
                   <div className="bg-slate-50 p-4 rounded-2xl border flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><Globe className="h-4 w-4" /></div>
                      <div>
                        <p className="text-xs font-bold">RTMP Hub</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold">Broadcasting</p>
                      </div>
                   </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-md rounded-[32px] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-8 bg-slate-900 text-white">
            <DialogTitle className="text-2xl font-headline font-bold">Schedule Stream</DialogTitle>
            <DialogDescription className="text-white/40 text-sm">Initialize a synchronized broadcast session.</DialogDescription>
          </DialogHeader>
          <div className="p-8 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Session Title</Label>
                <Input placeholder="e.g. Design Sync" value={newSession.name} onChange={(e) => setNewSession({...newSession, name: e.target.value})} className="h-12 rounded-xl bg-slate-50 border-none font-bold" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Video Source URL</Label>
                <Input placeholder="YouTube or MP4 link..." value={newSession.videoUrl} onChange={(e) => setNewSession({...newSession, videoUrl: e.target.value})} className="h-12 rounded-xl bg-slate-50 border-none font-medium" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Notes</Label>
                <Textarea placeholder="Internal description..." value={newSession.description} onChange={(e) => setNewSession({...newSession, description: e.target.value})} className="rounded-xl bg-slate-50 border-none min-h-[100px] text-sm" />
              </div>
            </div>
            <DialogFooter className="flex-row gap-2">
              <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)} className="h-12 rounded-xl font-bold flex-1">Cancel</Button>
              <Button onClick={handleCreateSession} disabled={isSubmitting} className="h-12 rounded-xl font-bold flex-[2] gap-2 shadow-lg shadow-primary/20">
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlayCircle className="h-4 w-4" />} Schedule
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
