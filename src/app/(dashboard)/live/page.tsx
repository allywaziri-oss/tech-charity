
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
  Maximize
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
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { 
  useFirestore, 
  useUser, 
  useCollection, 
  useDoc, 
  useMemoFirebase 
} from "@/firebase"
import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  serverTimestamp, 
  query, 
  orderBy, 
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
  const [isLive, setIsLive] = React.useState(false)
  const [showGoLiveModal, setShowGoLiveModal] = React.useState(false)
  
  // Local Player State
  const playerRef = React.useRef<any>(null)
  const [isMuted, setIsMuted] = React.useState(false)
  const [playedSeconds, setPlayedSeconds] = React.useState(0)
  const [duration, setDuration] = React.useState(0)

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

  // Firestore Data
  const sessionDocRef = useMemoFirebase(() => activeSessionId ? doc(db, "live_sessions", activeSessionId) : null, [db, activeSessionId])
  const { data: sessionData } = useDoc(sessionDocRef)

  const messagesQuery = useMemoFirebase(() => activeSessionId ? query(
    collection(db, "live_sessions", activeSessionId, "messages"),
    orderBy("timestamp", "asc")
  ) : null, [db, activeSessionId])
  const { data: messages } = useCollection<Message>(messagesQuery)

  const [newMessage, setNewMessage] = React.useState("")
  const chatEndRef = React.useRef<HTMLDivElement>(null)

  const isHost = user && sessionData && user.uid === sessionData.instructorId

  // Ensure user is signed in
  React.useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth)
    }
  }, [user, isUserLoading, auth])

  // Auto-scroll chat
  React.useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Synchronize playback for participants
  React.useEffect(() => {
    if (!isHost && sessionData?.playback && playerRef.current) {
      const { isPlaying, currentTime } = sessionData.playback
      
      // Sync time if drift is > 2 seconds
      const localTime = playerRef.current.getCurrentTime()
      if (Math.abs(localTime - currentTime) > 2) {
        playerRef.current.seekTo(currentTime, 'seconds')
      }
    }
  }, [sessionData?.playback, isHost])

  const handleStartSession = async () => {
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

    await setDoc(sessionRef, sessionPayload)
    
    setActiveSessionId(sessionId)
    setIsLive(true)
    setShowGoLiveModal(false)
    toast({ title: "Session Live", description: "Broadcast initialized successfully." })
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !activeSessionId || !user || sessionData?.controls?.isChatDisabled) return

    const messageRef = collection(db, "live_sessions", activeSessionId, "messages")
    await addDoc(messageRef, {
      userId: user.uid,
      userName: user.displayName || "Student",
      userAvatar: user.photoURL || `https://picsum.photos/seed/${user.uid}/40/40`,
      text: newMessage,
      timestamp: serverTimestamp()
    })
    setNewMessage("")
  }

  // Host Playback Actions
  const togglePlay = async () => {
    if (!isHost || !activeSessionId || !sessionData) return
    const newPlayingState = !sessionData.playback.isPlaying
    await updateDoc(doc(db, "live_sessions", activeSessionId), {
      "playback.isPlaying": newPlayingState,
      "playback.currentTime": playedSeconds,
      "playback.lastUpdated": new Date().toISOString()
    })
  }

  const handleSeek = async (value: number[]) => {
    if (!isHost || !activeSessionId) return
    const newTime = value[0]
    setPlayedSeconds(newTime)
    await updateDoc(doc(db, "live_sessions", activeSessionId), {
      "playback.currentTime": newTime,
      "playback.lastUpdated": new Date().toISOString()
    })
  }

  const onProgress = (state: { playedSeconds: number }) => {
    setPlayedSeconds(state.playedSeconds)
    // Periodically update Firestore if host to keep everyone in sync
    if (isHost && activeSessionId && Math.floor(state.playedSeconds) % 5 === 0) {
      updateDoc(doc(db, "live_sessions", activeSessionId), {
        "playback.currentTime": state.playedSeconds,
        "playback.lastUpdated": new Date().toISOString()
      })
    }
  }

  const endSession = async () => {
    if (activeSessionId && isHost) {
      await updateDoc(doc(db, "live_sessions", activeSessionId), { status: "completed" })
    }
    setIsLive(false)
    setActiveSessionId(null)
    toast({ title: "Session Concluded", description: "The live hub has been closed." })
  }

  if (isLive) {
    return (
      <div className="flex flex-col h-[calc(100svh-4rem)] lg:h-[calc(100vh-4rem)] overflow-hidden bg-slate-950 text-white animate-in fade-in duration-500">
        <header className="h-14 lg:h-16 border-b border-white/10 px-4 lg:px-6 flex items-center justify-between bg-slate-900/80 backdrop-blur-xl shrink-0 z-50">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center animate-pulse shadow-[0_0_15px_rgba(var(--primary),0.4)] shrink-0">
              <Radio className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="font-headline font-bold text-sm lg:text-base leading-tight text-white truncate">{sessionData?.name}</h2>
              <p className="text-[10px] text-white/50 uppercase tracking-[0.1em] font-bold">Live Hub Monitoring</p>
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
            <div className="flex-1 relative group bg-black flex items-center justify-center">
              <ReactPlayer
                ref={playerRef}
                url={sessionData?.videoUrl}
                playing={sessionData?.playback?.isPlaying ?? false}
                muted={isMuted}
                volume={1}
                width="100%"
                height="100%"
                onProgress={onProgress}
                onDuration={setDuration}
                style={{ pointerEvents: isHost ? 'auto' : 'none' }}
                config={{
                  file: { attributes: { controlsList: 'nodownload' } }
                }}
              />
              {!isHost && (
                <div className="absolute inset-0 z-10 cursor-default" />
              )}
            </div>

            {/* Controls Bar */}
            <div className="bg-slate-900/90 border-t border-white/10 p-4 lg:p-6 space-y-4">
              <div className="flex items-center gap-4">
                {isHost ? (
                  <Button variant="ghost" size="icon" onClick={togglePlay} className="h-10 w-10 rounded-full hover:bg-white/10">
                    {sessionData?.playback?.isPlaying ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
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
                  placeholder={sessionData?.controls?.isChatDisabled ? "Chat is disabled" : "Share your thoughts..."}
                  className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-xs placeholder:text-white/20"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  disabled={sessionData?.controls?.isChatDisabled}
                />
                <Button type="submit" size="icon" className="h-11 w-11 rounded-xl bg-primary shrink-0" disabled={!newMessage.trim() || sessionData?.controls?.isChatDisabled}>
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
    <div className="min-h-[calc(100vh-8rem)] relative pb-20">
      <div className="space-y-10 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-headline font-bold tracking-tight">Watch Party Hub</h1>
            <p className="text-muted-foreground text-lg">Initialize synchronized broadcast hubs for real-time collaboration.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white group cursor-pointer" onClick={() => setShowGoLiveModal(true)}>
            <div className="relative aspect-[21/9] sm:aspect-[21/7]">
              <Image 
                src="https://picsum.photos/seed/streaming/1200/500" 
                alt="Live Hub" 
                fill 
                className="object-cover transition-transform duration-700 group-hover:scale-105" 
                data-ai-hint="streaming office"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="absolute bottom-12 left-12 space-y-6 max-w-2xl">
                <div className="flex items-center gap-3">
                  <Badge className="bg-primary text-white border-none uppercase font-bold tracking-widest text-[10px] px-4 h-6">System Active</Badge>
                  <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <div key={i} className="h-6 w-6 rounded-full border-2 border-black bg-slate-800 flex items-center justify-center">
                        <Users className="h-3 w-3 text-white/50" />
                      </div>
                    ))}
                  </div>
                </div>
                <h2 className="text-4xl sm:text-5xl font-headline font-bold text-white leading-tight">Host a Synchronized Session</h2>
                <p className="text-white/60 text-lg font-medium">Control playback for your entire team or audience in perfect sync.</p>
                <Button className="rounded-2xl h-16 px-12 font-bold gap-3 shadow-[0_0_30px_rgba(var(--primary),0.3)] text-lg hover:scale-105 transition-all">
                  <Plus className="h-6 w-6" /> Initialize New Hub
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Configuration Dialog */}
      <Dialog open={showGoLiveModal} onOpenChange={setShowGoLiveModal}>
        <DialogContent className="max-w-xl rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-10 bg-slate-50 border-b relative overflow-hidden">
            <div className="relative z-10">
              <DialogTitle className="text-3xl font-headline font-bold">Configure Live Hub</DialogTitle>
              <DialogDescription className="text-base mt-2">Setup your synchronized real-time playback environment.</DialogDescription>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16" />
          </DialogHeader>

          <div className="p-10 space-y-8">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Hub Title</Label>
                <Input 
                  placeholder="e.g. Q4 Design Review" 
                  className="h-14 rounded-2xl bg-slate-50 border-none px-6 text-lg font-medium"
                  value={sessionSettings.title}
                  onChange={(e) => setSessionSettings({...sessionSettings, title: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Video Source (Link)</Label>
                <div className="relative">
                  <Input 
                    placeholder="YouTube, Vimeo, or direct MP4 link..." 
                    className="h-14 rounded-2xl bg-slate-50 border-none pl-6 pr-12 text-lg font-medium"
                    value={sessionSettings.videoUrl}
                    onChange={(e) => setSessionSettings({...sessionSettings, videoUrl: e.target.value})}
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <Play className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Access & Permissions</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border bg-slate-50/50 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold">Privacy</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{sessionSettings.privacy}</p>
                  </div>
                  <Select 
                    value={sessionSettings.privacy} 
                    onValueChange={(val: any) => setSessionSettings({...sessionSettings, privacy: val})}
                  >
                    <SelectTrigger className="w-24 h-9 rounded-xl border-none shadow-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {sessionSettings.privacy === "private" && (
                  <div className="p-4 rounded-2xl border bg-primary/5 border-primary/20 flex items-center justify-between animate-in zoom-in-95">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold">Audience</p>
                      <p className="text-[10px] text-primary/60 uppercase">Targeted</p>
                    </div>
                    <Select 
                      value={sessionSettings.audienceGroup} 
                      onValueChange={(val) => setSessionSettings({...sessionSettings, audienceGroup: val})}
                    >
                      <SelectTrigger className="w-24 h-9 rounded-xl border-none shadow-sm"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="team-alpha">Team Alpha</SelectItem>
                        <SelectItem value="leadership">Leadership</SelectItem>
                        <SelectItem value="technical">Technical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-4 rounded-2xl border bg-slate-50/50">
                  <Label className="text-xs font-bold">Interactive Chat</Label>
                  <Switch 
                    checked={sessionSettings.enableChat} 
                    onCheckedChange={(val) => setSessionSettings({...sessionSettings, enableChat: val})} 
                  />
                </div>
                <div className="flex items-center justify-between p-4 rounded-2xl border bg-slate-50/50">
                  <Label className="text-xs font-bold">Participant Audio</Label>
                  <Switch 
                    checked={sessionSettings.allowMic} 
                    onCheckedChange={(val) => setSessionSettings({...sessionSettings, allowMic: val})} 
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="p-10 bg-slate-50 border-t flex-col sm:flex-row gap-4">
            <Button variant="ghost" onClick={() => setShowGoLiveModal(false)} className="rounded-2xl h-14 font-bold flex-1">Cancel</Button>
            <Button onClick={handleStartSession} className="rounded-2xl px-12 h-14 font-bold gap-3 flex-[2] text-lg shadow-lg">
              Initialize Synchronized Hub
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Floating Action Button for smaller screens or quick access */}
      <Button 
        onClick={() => setShowGoLiveModal(true)} 
        className="fixed bottom-8 right-8 h-16 w-16 rounded-full shadow-2xl flex items-center justify-center p-0 animate-bounce group z-40 lg:hidden"
      >
        <Radio className="h-6 w-6 group-hover:scale-110 transition-transform" />
      </Button>
    </div>
  )
}
