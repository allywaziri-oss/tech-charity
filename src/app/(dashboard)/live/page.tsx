
'use client';

import * as React from "react"
import dynamic from 'next/dynamic'
import { 
  Video, 
  Users, 
  Clock, 
  Play, 
  Pause,
  Radio,
  Plus,
  MessageSquare,
  Send,
  LogOut,
  Shield,
  Settings2,
  Lock,
  Globe,
  ChevronRight,
  Loader2,
  Volume2,
  VolumeX,
  Maximize,
  Search,
  Monitor,
  X,
  PlayCircle
} from "lucide-react"
import Image from "next/image"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { 
  useFirestore, 
  useUser, 
  useCollection, 
  useDoc, 
  useMemoFirebase,
  errorEmitter,
  FirestorePermissionError
} from "@/firebase"
import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  serverTimestamp, 
  query, 
  orderBy, 
  where,
  updateDoc 
} from "firebase/firestore"
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login"
import { useAuth } from "@/firebase/provider"

// Dynamically import ReactPlayer to avoid SSR hydration issues
const ReactPlayer = dynamic(() => import('react-player/lazy'), { ssr: false })

// --- Types ---

type Message = {
  id: string
  userId: string
  userName: string
  userAvatar: string
  text: string
  timestamp: any
}

type LiveSession = {
  id: string
  name: string
  description?: string
  status: 'live' | 'completed' | 'cancelled'
  instructorId: string
  videoUrl: string
  playback: {
    isPlaying: boolean
    currentTime: number
    lastUpdated: string
  }
  controls: {
    isChatDisabled: boolean
    isMicDisabled: boolean
    isCamDisabled: boolean
  }
}

type SessionSettings = {
  title: string
  description: string
  videoUrl: string
  privacy: "public" | "private"
  audienceGroup: string
  enableChat: boolean
  allowMic: boolean
  allowCam: boolean
}

export default function RealTimeLivePage() {
  const db = useFirestore()
  const auth = useAuth()
  const { user, isUserLoading } = useUser()
  const [activeSessionId, setActiveSessionId] = React.useState<string | null>(null)
  const [showGoLiveModal, setShowGoLiveModal] = React.useState(false)
  
  // Local Player State
  const playerRef = React.useRef<any>(null)
  const [isMuted, setIsMuted] = React.useState(false)
  const [playedSeconds, setPlayedSeconds] = React.useState(0)
  const [duration, setDuration] = React.useState(0)
  const [isReady, setIsReady] = React.useState(false)

  // Settings for New Session
  const [sessionSettings, setSessionSettings] = React.useState<SessionSettings>({
    title: "",
    description: "",
    videoUrl: "",
    privacy: "public",
    audienceGroup: "",
    enableChat: true,
    allowMic: true,
    allowCam: true,
  })

  // Firestore Data: Active Session
  const sessionDocRef = useMemoFirebase(() => (activeSessionId && user) ? doc(db, "live_sessions", activeSessionId) : null, [db, activeSessionId, user])
  const { data: sessionData, isLoading: isSessionLoading } = useDoc<LiveSession>(sessionDocRef)

  // Firestore Data: Messages
  const messagesQuery = useMemoFirebase(() => (activeSessionId && user) ? query(
    collection(db, "live_sessions", activeSessionId, "messages"),
    orderBy("timestamp", "asc")
  ) : null, [db, activeSessionId, user])
  const { data: messages } = useCollection<Message>(messagesQuery)

  // Firestore Data: All Active Sessions
  const allSessionsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(db, "live_sessions"),
      where("status", "==", "live")
    );
  }, [db, user])
  const { data: availableSessions } = useCollection<LiveSession>(allSessionsQuery)

  const [newMessage, setNewMessage] = React.useState("")
  const chatEndRef = React.useRef<HTMLDivElement>(null)

  const isHost = user && sessionData && user.uid === sessionData.instructorId

  // Ensure user is signed in
  React.useEffect(() => {
    if (!isUserLoading && !user && auth) {
      initiateAnonymousSignIn(auth)
    }
  }, [user, isUserLoading, auth])

  // Auto-scroll chat
  React.useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Synchronize playback for participants
  React.useEffect(() => {
    if (!isHost && sessionData?.playback && playerRef.current && isReady) {
      const { isPlaying, currentTime } = sessionData.playback
      
      // Sync time if drift is > 2 seconds
      const localTime = playerRef.current.getCurrentTime()
      if (Math.abs(localTime - currentTime) > 2.5) {
        playerRef.current.seekTo(currentTime, 'seconds')
      }
    }
  }, [sessionData?.playback, isHost, isReady])

  const handleStartSession = () => {
    if (!sessionSettings.title || !sessionSettings.videoUrl || !user) {
      toast({ 
        title: "Configuration Required", 
        description: "Title and Video URL are required.", 
        variant: "destructive" 
      })
      return
    }

    const sessionId = doc(collection(db, "live_sessions")).id
    const sessionRef = doc(db, "live_sessions", sessionId)

    const sessionPayload = {
      id: sessionId,
      name: sessionSettings.title,
      description: sessionSettings.description,
      status: "live",
      instructorId: user.uid,
      videoUrl: sessionSettings.videoUrl,
      playback: {
        isPlaying: true,
        currentTime: 0,
        lastUpdated: new Date().toISOString()
      },
      controls: {
        isChatDisabled: !sessionSettings.enableChat,
        isMicDisabled: !sessionSettings.allowMic,
        isCamDisabled: !sessionSettings.allowCam
      }
    }

    setDoc(sessionRef, sessionPayload).catch(err => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: sessionRef.path,
        operation: 'create',
        requestResourceData: sessionPayload
      }))
    })
    
    setActiveSessionId(sessionId)
    setShowGoLiveModal(false)
    toast({ title: "Session Live", description: "Broadcast initialized successfully." })
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !activeSessionId || !user || sessionData?.controls?.isChatDisabled) return

    const messageRef = collection(db, "live_sessions", activeSessionId, "messages")
    const payload = {
      userId: user.uid,
      userName: user.displayName || "Student",
      userAvatar: user.photoURL || `https://picsum.photos/seed/${user.uid}/40/40`,
      text: newMessage,
      timestamp: serverTimestamp()
    }

    addDoc(messageRef, payload).catch(err => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `live_sessions/${activeSessionId}/messages`,
        operation: 'create',
        requestResourceData: payload
      }))
    })
    setNewMessage("")
  }

  const togglePlay = () => {
    if (!isHost || !activeSessionId || !sessionData) return
    const newPlayingState = !sessionData.playback.isPlaying
    const updates = {
      "playback.isPlaying": newPlayingState,
      "playback.currentTime": playedSeconds,
      "playback.lastUpdated": new Date().toISOString()
    }
    updateDoc(doc(db, "live_sessions", activeSessionId), updates).catch(err => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `live_sessions/${activeSessionId}`,
        operation: 'update',
        requestResourceData: updates
      }))
    })
  }

  const handleSeek = (value: number[]) => {
    if (!isHost || !activeSessionId) return
    const newTime = value[0]
    setPlayedSeconds(newTime)
    if (playerRef.current) {
      playerRef.current.seekTo(newTime, 'seconds')
    }
    const updates = {
      "playback.currentTime": newTime,
      "playback.lastUpdated": new Date().toISOString()
    }
    updateDoc(doc(db, "live_sessions", activeSessionId), updates).catch(err => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `live_sessions/${activeSessionId}`,
        operation: 'update',
        requestResourceData: updates
      }))
    })
  }

  const onProgress = (state: { playedSeconds: number }) => {
    setPlayedSeconds(state.playedSeconds)
    // Periodically update Firestore if host to keep everyone in sync
    if (isHost && activeSessionId && Math.floor(state.playedSeconds) % 5 === 0) {
      updateDoc(doc(db, "live_sessions", activeSessionId), {
        "playback.currentTime": state.playedSeconds,
        "playback.lastUpdated": new Date().toISOString()
      }).catch(() => {})
    }
  }

  const endSession = () => {
    if (activeSessionId && isHost) {
      updateDoc(doc(db, "live_sessions", activeSessionId), { status: "completed" }).catch(() => {})
    }
    setActiveSessionId(null)
    toast({ title: "Session Concluded", description: "The live hub has been closed." })
  }

  if (activeSessionId && sessionData && sessionData.status === 'live') {
    return (
      <div className="flex flex-col h-[calc(100svh-4rem)] lg:h-[calc(100vh-4rem)] overflow-hidden bg-slate-950 text-white animate-in fade-in duration-500">
        <header className="h-14 lg:h-16 border-b border-white/10 px-4 lg:px-6 flex items-center justify-between bg-slate-900/80 backdrop-blur-xl shrink-0 z-50">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center animate-pulse shadow-[0_0_15px_rgba(var(--primary),0.4)] shrink-0">
              <Radio className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="font-headline font-bold text-sm lg:text-base leading-tight text-white truncate">{sessionData.name}</h2>
              <p className="text-[10px] text-white/50 uppercase tracking-[0.1em] font-bold">
                {isHost ? "Broadcasting Control" : "Synchronized Feed"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="destructive" size="sm" onClick={endSession} className="rounded-lg font-bold h-8 px-4 text-xs">
               <LogOut className="h-3.5 w-3.5 mr-2" /> {isHost ? "End Hub" : "Leave"}
             </Button>
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
          <main className="flex-1 bg-black flex flex-col overflow-hidden relative">
            <div className="flex-1 relative group bg-black flex items-center justify-center overflow-hidden">
              <ReactPlayer
                ref={playerRef}
                url={sessionData.videoUrl}
                playing={sessionData.playback?.isPlaying ?? false}
                muted={isMuted}
                volume={1}
                width="100%"
                height="100%"
                onReady={() => setIsReady(true)}
                onProgress={onProgress}
                onDuration={setDuration}
                config={{
                  file: { attributes: { controlsList: 'nodownload' } }
                }}
              />
              {!isHost && (
                <div className="absolute inset-0 z-10 cursor-default bg-transparent" />
              )}
              {!isReady && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900 gap-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-sm font-medium text-white/60 uppercase tracking-widest">Waking up media engines...</p>
                </div>
              )}
            </div>

            {/* Controls Bar */}
            <div className="bg-slate-900/90 border-t border-white/10 p-4 lg:p-6 space-y-4">
              <div className="flex items-center gap-4">
                {isHost ? (
                  <Button variant="ghost" size="icon" onClick={togglePlay} className="h-10 w-10 rounded-full hover:bg-white/10">
                    {sessionData.playback.isPlaying ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
                  </Button>
                ) : (
                   <div className="h-10 w-10 flex items-center justify-center">
                     <Radio className="h-5 w-5 text-primary animate-pulse" />
                   </div>
                )}
                
                <div className="flex-1 space-y-2">
                  <Slider 
                    value={[playedSeconds]} 
                    max={duration || 100} 
                    step={1}
                    onValueChange={isHost ? handleSeek : undefined}
                    className={cn("cursor-pointer", !isHost && "pointer-events-none opacity-50")}
                  />
                  <div className="flex justify-between text-[10px] font-mono text-white/40">
                    <span>{new Date(playedSeconds * 1000).toISOString().substr(11, 8)}</span>
                    <span>{new Date(duration * 1000).toISOString().substr(11, 8)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={() => setIsMuted(!isMuted)} className="h-10 w-10 hover:bg-white/10">
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </Button>
                  <Button variant="ghost" size="icon" className="h-10 w-10 hover:bg-white/10">
                    <Maximize className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          </main>

          <aside className="w-full lg:w-[340px] xl:w-[400px] flex flex-col border-l border-white/10 bg-slate-900 shrink-0 h-[300px] lg:h-auto">
            <div className="p-4 lg:p-6 border-b border-white/10 flex items-center justify-between bg-slate-900/50">
              <h3 className="font-headline font-bold text-sm lg:text-base flex items-center gap-2 text-white">
                <MessageSquare className="h-4 w-4 text-primary" /> Live Discussion
              </h3>
              <Badge variant="outline" className="text-[9px] border-white/10 text-white/50">{messages?.length || 0}</Badge>
            </div>
            
            <ScrollArea className="flex-1 px-4 py-4">
              <div className="space-y-6">
                {messages?.map((m) => (
                  <div key={m.id} className="flex gap-3 animate-in slide-in-from-bottom-2 duration-300">
                    <Avatar className="h-8 w-8 border border-white/10">
                      <AvatarImage src={m.userAvatar} />
                      <AvatarFallback className="bg-slate-700 text-[10px]">{m.userName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-primary">{m.userName}</span>
                        <span className="text-[8px] text-white/20 font-medium">
                          {m.timestamp?.toDate?.() ? m.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Sending..."}
                        </span>
                      </div>
                      <div className="bg-white/5 rounded-2xl p-3 text-xs text-white/80 border border-white/5">
                        {m.text}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            </ScrollArea>

            <div className="p-4 lg:p-6 border-t border-white/10 bg-black/40">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input 
                  placeholder={sessionData.controls.isChatDisabled ? "Chat is disabled" : "Share your thoughts..."}
                  className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-xs placeholder:text-white/20"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  disabled={sessionData.controls.isChatDisabled}
                />
                <Button type="submit" size="icon" className="h-11 w-11 rounded-xl bg-primary shrink-0" disabled={!newMessage.trim() || sessionData.controls.isChatDisabled}>
                  <Send className="h-4 w-4 text-white" />
                </Button>
              </form>
            </div>
          </aside>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] relative pb-20 space-y-12">
      <div className="space-y-4 animate-in fade-in duration-500">
        <h1 className="text-4xl font-headline font-bold tracking-tight">Watch Party Hub</h1>
        <p className="text-muted-foreground text-lg">Join or host synchronized broadcast hubs for real-time collaboration.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white group cursor-pointer" onClick={() => setShowGoLiveModal(true)}>
            <div className="relative aspect-[21/9]">
              <Image 
                src="https://picsum.photos/seed/streaming/1200/500" 
                alt="Live Hub" 
                fill 
                className="object-cover transition-transform duration-700 group-hover:scale-105" 
                data-ai-hint="streaming workspace"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="absolute bottom-10 left-10 space-y-4 max-w-xl text-left">
                <Badge className="bg-primary text-white border-none uppercase font-bold tracking-widest text-[10px] px-4 h-6">System Ready</Badge>
                <h2 className="text-3xl sm:text-4xl font-headline font-bold text-white">Start New Hub</h2>
                <p className="text-white/60 text-base">Control playback for your entire team in perfect sync.</p>
                <Button className="rounded-2xl h-14 px-10 font-bold gap-3 shadow-lg text-base">
                  <Plus className="h-5 w-5" /> Initialize Now
                </Button>
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            <h3 className="text-xl font-headline font-bold flex items-center gap-2">
              <Monitor className="h-5 w-5 text-primary" /> Active Broadcasts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableSessions?.map(session => (
                <Card key={session.id} className="border-none shadow-sm rounded-2xl bg-white overflow-hidden hover:shadow-md transition-all group">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="bg-primary/10 text-primary border-none text-[10px] font-bold">LIVE NOW</Badge>
                      <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-bold">
                        <Users className="h-3 w-3" /> 12 Watching
                      </span>
                    </div>
                    <div className="text-left">
                      <h4 className="font-headline font-bold text-lg group-hover:text-primary transition-colors">{session.name}</h4>
                      <p className="text-sm text-muted-foreground line-clamp-1">{session.description}</p>
                    </div>
                    <Button onClick={() => setActiveSessionId(session.id)} className="w-full rounded-xl gap-2 font-bold h-11">
                      <ChevronRight className="h-4 w-4" /> Join Session
                    </Button>
                  </CardContent>
                </Card>
              ))}
              {availableSessions?.length === 0 && (
                <div className="col-span-full py-12 text-center border-2 border-dashed rounded-[2rem] bg-slate-50">
                  <Video className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-400 font-medium">No active public sessions found.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="space-y-6">
           <Card className="border-none shadow-sm rounded-[2rem] bg-white overflow-hidden">
             <CardHeader className="bg-slate-900 text-white p-6">
               <CardTitle className="text-lg font-headline">Recent Hubs</CardTitle>
               <CardDescription className="text-white/40">History of your broadcasts.</CardDescription>
             </CardHeader>
             <CardContent className="p-6 space-y-4">
                <div className="p-4 rounded-xl border bg-slate-50 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-white flex items-center justify-center border">
                    <Video className="h-5 w-5 text-slate-400" />
                  </div>
                  <div className="min-w-0 text-left">
                    <p className="text-sm font-bold truncate">Q3 Design Sync</p>
                    <p className="text-[10px] text-muted-foreground">Ended 2 days ago</p>
                  </div>
                </div>
                <Button variant="outline" className="w-full rounded-xl h-10 text-xs font-bold">View History</Button>
             </CardContent>
           </Card>
        </aside>
      </div>

      <Dialog open={showGoLiveModal} onOpenChange={setShowGoLiveModal}>
        <DialogContent className="max-w-xl rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-10 bg-slate-50 border-b relative overflow-hidden">
            <div className="relative z-10 text-left">
              <DialogTitle className="text-3xl font-headline font-bold">Configure Hub</DialogTitle>
              <DialogDescription className="text-base mt-2">Setup your synchronized playback environment.</DialogDescription>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16" />
          </DialogHeader>

          <div className="p-10 space-y-8 overflow-y-auto max-h-[60vh] custom-scrollbar text-left">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Hub Title</Label>
                <Input 
                  placeholder="e.g. Weekly Workshop" 
                  className="h-12 rounded-xl bg-slate-50 border-none px-4 font-medium"
                  value={sessionSettings.title}
                  onChange={(e) => setSessionSettings({...sessionSettings, title: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Video Link</Label>
                <div className="relative">
                  <Input 
                    placeholder="YouTube, Vimeo, or MP4 link..." 
                    className="h-12 rounded-xl bg-slate-50 border-none px-4 pr-12 font-medium"
                    value={sessionSettings.videoUrl}
                    onChange={(e) => setSessionSettings({...sessionSettings, videoUrl: e.target.value})}
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <Play className="h-4 w-4 text-primary" />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Privacy & Controls</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border bg-slate-50/50 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold">Access</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{sessionSettings.privacy}</p>
                  </div>
                  <Select 
                    value={sessionSettings.privacy} 
                    onValueChange={(val: any) => setSessionSettings({...sessionSettings, privacy: val})}
                  >
                    <SelectTrigger className="w-24 h-8 rounded-lg border-none shadow-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="private">Targeted</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {sessionSettings.privacy === "private" && (
                  <div className="p-4 rounded-xl border bg-primary/5 border-primary/20 flex items-center justify-between animate-in zoom-in-95">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold">Audience</p>
                      <p className="text-[10px] text-primary/60 uppercase">Group</p>
                    </div>
                    <Select 
                      value={sessionSettings.audienceGroup} 
                      onValueChange={(val) => setSessionSettings({...sessionSettings, audienceGroup: val})}
                    >
                      <SelectTrigger className="w-24 h-8 rounded-lg border-none shadow-sm"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tech-staff">Tech Staff</SelectItem>
                        <SelectItem value="new-hires">New Hires</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-4 rounded-xl border bg-slate-50/50">
                  <Label className="text-[10px] font-bold uppercase">Live Chat</Label>
                  <Switch 
                    checked={sessionSettings.enableChat} 
                    onCheckedChange={(val) => setSessionSettings({...sessionSettings, enableChat: val})} 
                  />
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl border bg-slate-50/50">
                  <Label className="text-[10px] font-bold uppercase">Cam Lock</Label>
                  <Switch 
                    checked={sessionSettings.allowCam} 
                    onCheckedChange={(val) => setSessionSettings({...sessionSettings, allowCam: val})} 
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="p-8 bg-slate-50 border-t flex-col sm:flex-row gap-3">
            <Button variant="ghost" onClick={() => setShowGoLiveModal(false)} className="rounded-xl h-12 font-bold flex-1">Cancel</Button>
            <Button onClick={handleStartSession} className="rounded-xl px-12 h-12 font-bold gap-3 flex-[2] shadow-lg">
              Launch Broadcast
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Button 
        onClick={() => setShowGoLiveModal(true)} 
        className="fixed bottom-8 right-8 h-16 w-16 rounded-full shadow-2xl flex items-center justify-center p-0 animate-bounce group z-40 lg:hidden"
      >
        <Radio className="h-6 w-6 group-hover:scale-110 transition-transform" />
      </Button>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
    </div>
  )
}
