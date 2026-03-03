
"use client"

import * as React from "react"
import { 
  Video, 
  Users, 
  Clock, 
  Play, 
  Radio,
  Plus,
  Mic,
  MicOff,
  VideoOff,
  MessageSquare,
  Send,
  LogOut,
  Shield,
  UserPlus,
  Settings2,
  Lock,
  Globe,
  ChevronRight,
  Loader2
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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

// --- Types ---

type Message = {
  id: string
  userId: string
  userName: string
  userAvatar: string
  text: string
  timestamp: any
}

type Participant = {
  id: string
  name: string
  avatar: string
  isMicOn: boolean
  isCamOn: boolean
}

type SessionSettings = {
  title: string
  description: string
  privacy: "public" | "private"
  audienceGroup: string
  enableChat: boolean
  allowMic: boolean
  allowCam: boolean
}

export default function StudentLivePage() {
  const db = useFirestore()
  const auth = useAuth()
  const { user, isUserLoading } = useUser()
  const [activeSessionId, setActiveSessionId] = React.useState<string | null>(null)
  const [isLive, setIsLive] = React.useState(false)
  const [showGoLiveModal, setShowGoLiveModal] = React.useState(false)
  
  // Settings for New Session
  const [sessionSettings, setSessionSettings] = React.useState<SessionSettings>({
    title: "",
    description: "",
    privacy: "public",
    audienceGroup: "",
    enableChat: true,
    allowMic: true,
    allowCam: true,
  })

  // Local Media State
  const [localStream, setLocalStream] = React.useState<MediaStream | null>(null)
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const [isMicMuted, setIsMicMuted] = React.useState(false)
  const [isCamOff, setIsCamOff] = React.useState(false)

  // Remote Media Simulation (In a real 1-to-many, we'd have multiple PeerConnections)
  // For the sake of this prototype UI, we simulate participant videos 
  const [mockParticipants, setMockParticipants] = React.useState<Participant[]>([])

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

  // Capture Media
  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      })
      setLocalStream(stream)
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err) {
      console.error("Camera access denied:", err)
      toast({ 
        variant: "destructive", 
        title: "Camera Error", 
        description: "Please allow camera access to start a live session." 
      })
    }
  }

  const handleStartSession = async () => {
    if (!sessionSettings.title || !user) {
      toast({ title: "Configuration Required", description: "Title is required and you must be signed in.", variant: "destructive" })
      return
    }

    // Initialize media before going live
    await initializeMedia()

    const sessionId = doc(collection(db, "live_sessions")).id
    const sessionRef = doc(db, "live_sessions", sessionId)

    const sessionPayload = {
      id: sessionId,
      name: sessionSettings.title,
      description: sessionSettings.description,
      status: "live",
      instructorId: user.uid,
      scheduledStartTime: new Date().toISOString(),
      durationMinutes: 60,
      meetingLink: `${window.location.origin}/live?session=${sessionId}`,
      controls: {
        isMutedAll: false,
        isCamDisabledAll: false,
        isChatDisabled: !sessionSettings.enableChat
      }
    }

    await setDoc(sessionRef, sessionPayload)
    
    setActiveSessionId(sessionId)
    setIsLive(true)
    setShowGoLiveModal(false)
    toast({ title: "Session Live", description: "Broadcasting started in real-time." })
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !activeSessionId || !user || sessionData?.controls?.isChatDisabled) return

    const messageRef = collection(db, "live_sessions", activeSessionId, "messages")
    await addDoc(messageRef, {
      userId: user.uid,
      userName: user.displayName || "Anonymous User",
      userAvatar: user.photoURL || `https://picsum.photos/seed/${user.uid}/40/40`,
      text: newMessage,
      timestamp: serverTimestamp()
    })
    setNewMessage("")
  }

  const toggleMic = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => track.enabled = !track.enabled)
      setIsMicMuted(!isMicMuted)
    }
  }

  const toggleCam = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => track.enabled = !track.enabled)
      setIsCamOff(!isCamOff)
    }
  }

  const handleToggleGlobalMute = async (val: boolean) => {
    if (!activeSessionId) return
    const sessionRef = doc(db, "live_sessions", activeSessionId)
    await updateDoc(sessionRef, { "controls.isMutedAll": val })
  }

  const handleToggleGlobalCam = async (val: boolean) => {
    if (!activeSessionId) return
    const sessionRef = doc(db, "live_sessions", activeSessionId)
    await updateDoc(sessionRef, { "controls.isCamDisabledAll": val })
  }

  const handleToggleGlobalChat = async (val: boolean) => {
    if (!activeSessionId) return
    const sessionRef = doc(db, "live_sessions", activeSessionId)
    await updateDoc(sessionRef, { "controls.isChatDisabled": val })
  }

  const endSession = async () => {
    if (activeSessionId) {
      const sessionRef = doc(db, "live_sessions", activeSessionId)
      await updateDoc(sessionRef, { status: "completed" })
    }
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop())
    }
    setIsLive(false)
    setActiveSessionId(null)
    setLocalStream(null)
    toast({ title: "Session Ended", description: "The live broadcast has been archived." })
  }

  // Effect to apply global controls from host
  React.useEffect(() => {
    if (sessionData?.controls?.isMutedAll && !isMicMuted) {
      toggleMic()
      toast({ title: "Muted by Host", description: "The host has muted all participants." })
    }
    if (sessionData?.controls?.isCamDisabledAll && !isCamOff) {
      toggleCam()
      toast({ title: "Video Disabled", description: "The host has disabled all cameras." })
    }
  }, [sessionData?.controls])

  if (isLive) {
    return (
      <div className="flex flex-col h-[calc(100svh-4rem)] lg:h-[calc(100vh-4rem)] overflow-hidden bg-slate-950 text-white animate-in fade-in duration-500">
        <header className="h-14 lg:h-16 border-b border-white/10 px-4 lg:px-6 flex items-center justify-between bg-slate-900/80 backdrop-blur-xl shrink-0 z-50">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="h-7 w-7 lg:h-8 lg:w-8 rounded-lg bg-destructive flex items-center justify-center animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.4)] shrink-0">
              <Radio className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="font-headline font-bold text-sm lg:text-base leading-tight text-white truncate">{sessionSettings.title || sessionData?.name}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-[8px] lg:text-[9px] text-white/50 uppercase tracking-[0.1em] font-bold">Host: {user?.displayName || "You"}</p>
                <div className="h-0.5 w-0.5 rounded-full bg-white/20" />
                <p className="text-[8px] lg:text-[9px] text-primary uppercase tracking-[0.1em] font-bold">Real-time Stream</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
             <Button variant="destructive" size="sm" onClick={endSession} className="rounded-lg font-bold gap-2 h-8 px-4 shadow-lg shadow-destructive/20 hover:scale-105 transition-all text-xs">
               <LogOut className="h-3 w-3" /> End
             </Button>
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden relative">
          <main className="flex-1 p-3 lg:p-6 overflow-y-auto custom-scrollbar-dark bg-slate-950">
            <div className="grid grid-cols-1 max-w-4xl mx-auto gap-4">
              <div className="relative aspect-video rounded-3xl bg-slate-900 overflow-hidden border border-white/5 shadow-2xl ring-1 ring-white/10">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted={true} 
                  className={cn("w-full h-full object-cover", isCamOff && "hidden")}
                />
                {isCamOff && (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/20 backdrop-blur-sm">
                    <Avatar className="h-20 w-20 lg:h-32 lg:w-32 border-4 border-white/10">
                      <AvatarImage src={user?.photoURL || ""} />
                      <AvatarFallback className="bg-slate-700 text-2xl font-bold">{user?.displayName?.charAt(0) || "Y"}</AvatarFallback>
                    </Avatar>
                    <p className="mt-4 text-sm font-bold text-white/40 uppercase tracking-widest">Camera Off</p>
                  </div>
                )}
                <div className="absolute bottom-5 left-5 flex items-center gap-3">
                  <div className="bg-black/60 backdrop-blur-xl border border-white/10 text-[10px] font-bold py-1.5 px-4 rounded-xl flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                    {user?.displayName || "Broadcaster"} (Host)
                  </div>
                  {isMicMuted && (
                    <div className="h-9 w-9 rounded-xl bg-destructive/90 backdrop-blur-md flex items-center justify-center text-white border border-white/10">
                      <MicOff className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </main>

          <aside className="hidden lg:flex w-[340px] xl:w-[400px] flex-col border-l border-white/10 bg-slate-900 shrink-0 shadow-2xl z-40">
            <div className="p-4 lg:p-6 border-b border-white/10 flex items-center justify-between bg-slate-950/40 backdrop-blur-md">
              <h3 className="font-headline font-bold text-base flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" /> Live Chat
              </h3>
              {sessionData?.controls?.isChatDisabled && (
                <Badge variant="destructive" className="text-[8px] uppercase font-bold">Locked</Badge>
              )}
            </div>
            
            <ScrollArea className="flex-1 px-4 py-4">
              <div className="space-y-4 lg:space-y-6">
                {messages?.map((m) => (
                  <div key={m.id} className="flex gap-3 animate-in slide-in-from-right-4 duration-300">
                    <Avatar className="h-8 w-8 shrink-0 border border-white/10">
                      <AvatarImage src={m.userAvatar} />
                      <AvatarFallback className="bg-slate-700 text-[10px]">{m.userName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-primary">{m.userName}</span>
                          <span className="text-[8px] text-white/20 font-medium">{m.timestamp?.toDate?.() ? m.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"}</span>
                        </div>
                        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-3 text-xs text-white/80 leading-relaxed rounded-tl-none border border-white/5">
                          {m.text}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            </ScrollArea>

            <div className="p-4 lg:p-6 border-t border-white/10 bg-black/60 backdrop-blur-xl">
              {sessionData?.controls?.isChatDisabled ? (
                <div className="p-4 bg-destructive/5 border border-destructive/10 rounded-2xl text-center">
                  <p className="text-[9px] font-bold text-destructive/60 uppercase tracking-widest">Chat is disabled by host</p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <Input 
                    placeholder="Type a message..." 
                    className="bg-white/5 border-white/5 h-12 rounded-xl focus-visible:ring-1 focus-visible:ring-primary text-white text-xs"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <button type="submit" className="h-12 w-12 shrink-0 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 hover:scale-105 transition-all">
                    <Send className="h-4 w-4 text-white" />
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>

        <footer className="h-20 border-t border-white/10 bg-slate-900/95 backdrop-blur-3xl px-4 lg:px-8 flex items-center justify-between shrink-0 z-50">
          <div className="flex items-center gap-3">
            <Button 
              variant={isMicMuted ? "destructive" : "secondary"} 
              size="icon" 
              className="h-11 w-11 rounded-xl transition-all shadow-md"
              onClick={toggleMic}
            >
              {isMicMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
            <Button 
              variant={isCamOff ? "destructive" : "secondary"} 
              size="icon" 
              className="h-11 w-11 rounded-xl transition-all shadow-md"
              onClick={toggleCam}
            >
              {isCamOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
            </Button>
          </div>

          <div className="hidden md:flex items-center gap-8 bg-black/40 px-8 py-2 rounded-full border border-white/10">
             <div className="flex items-center gap-3 pr-6 border-r border-white/10">
                <Label className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Mute All</Label>
                <Switch 
                  checked={sessionData?.controls?.isMutedAll} 
                  onCheckedChange={handleToggleGlobalMute} 
                  className="data-[state=checked]:bg-primary scale-90"
                />
             </div>
             <div className="flex items-center gap-3 pr-6 border-r border-white/10">
                <Label className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Video Lock</Label>
                <Switch 
                  checked={sessionData?.controls?.isCamDisabledAll} 
                  onCheckedChange={handleToggleGlobalCam}
                  className="data-[state=checked]:bg-primary scale-90"
                />
             </div>
             <div className="flex items-center gap-3">
                <Label className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Chat Lock</Label>
                <Switch 
                  checked={sessionData?.controls?.isChatDisabled} 
                  onCheckedChange={handleToggleGlobalChat}
                  className="data-[state=checked]:bg-primary scale-90"
                />
             </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-11 w-11 text-white/30 hover:text-white rounded-xl hover:bg-white/5">
              <Settings2 className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-11 w-11 text-white/30 hover:text-white rounded-xl hover:bg-white/5">
              <Shield className="h-5 w-5" />
            </Button>
          </div>
        </footer>
      </div>
    )
  }

  return (
    <div className="space-y-6 lg:space-y-10 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-4xl font-headline font-bold text-foreground tracking-tight leading-none">Live Hub</h1>
          <p className="text-muted-foreground mt-2 text-sm lg:text-lg font-medium max-w-xl leading-relaxed">Broadcast real-time workshops or join active sessions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center gap-3 px-1">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
              <span className="relative inline-flex rounded-full h-full w-full bg-destructive"></span>
            </span>
            <h2 className="text-xl lg:text-2xl font-headline font-bold text-foreground">Featured Live Stream</h2>
          </div>
          
          <Card className="border-none shadow-xl rounded-[2.5rem] overflow-hidden group bg-white border border-slate-50">
            <div className="relative aspect-video">
              <Image 
                src="https://picsum.photos/seed/live/1200/675" 
                alt="Live" 
                fill 
                className="object-cover"
                data-ai-hint="live stream"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 lg:bottom-10 lg:left-10 lg:right-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-2">
                    <Badge className="bg-primary/20 text-white border-none font-bold uppercase tracking-[0.2em] text-[10px] px-3 py-1">Real-time Session</Badge>
                    <h3 className="text-xl lg:text-3xl font-headline font-bold text-white">Advanced Fullstack Architecture</h3>
                    <p className="text-white/60 text-sm">Join the current broadcast and interact with mentors.</p>
                  </div>
                  <Button onClick={() => setShowGoLiveModal(true)} className="rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold h-14 px-10 gap-2 shadow-xl hover:scale-105 transition-all">
                    <Radio className="h-5 w-5" /> Start Broadcast
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-2xl rounded-[2.5rem] bg-slate-900 text-white overflow-hidden relative p-8 h-full flex flex-col justify-center">
             <div className="space-y-6 relative z-10">
                <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center shadow-xl shadow-primary/20">
                  <Video className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-2xl font-headline font-bold tracking-tight">Configure Your Room</h4>
                  <p className="text-sm text-white/60 leading-relaxed">Prepare your equipment and set privacy controls before going live.</p>
                </div>
                <Button onClick={() => setShowGoLiveModal(true)} variant="secondary" className="w-full h-14 rounded-2xl font-bold gap-2 hover:bg-white transition-all">
                  Initialize Room <ChevronRight className="h-4 w-4" />
                </Button>
             </div>
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-[80px] -mr-16 -mt-16" />
          </Card>
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-10 right-10 z-[100]">
        <Button 
          onClick={() => setShowGoLiveModal(true)}
          className="h-20 w-20 rounded-[2.5rem] shadow-2xl border-4 border-white bg-primary hover:bg-primary/90 transition-all hover:scale-105 group"
        >
          <Radio className="h-8 w-8 text-white group-hover:scale-110 transition-transform" />
        </Button>
      </div>

      {/* Configuration Dialog */}
      <Dialog open={showGoLiveModal} onOpenChange={setShowGoLiveModal}>
        <DialogContent className="max-w-xl rounded-[2rem] p-0 overflow-hidden border-none shadow-2xl bg-white">
          <DialogHeader className="p-8 bg-slate-50 border-b border-slate-100">
            <div className="flex items-center gap-4 mb-2">
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
                <Radio className="h-5 w-5" />
              </div>
              <DialogTitle className="text-2xl font-headline font-bold">Configure Stream</DialogTitle>
            </div>
            <DialogDescription className="text-muted-foreground font-medium">Verify your session metadata and privacy rules.</DialogDescription>
          </DialogHeader>

          <div className="p-8 space-y-8">
            <div className="space-y-3">
              <Label className="font-bold text-base tracking-tight">Session Title</Label>
              <Input 
                placeholder="e.g. Next.js Architecture Masterclass" 
                className="h-12 rounded-xl bg-slate-50 border-none px-6 text-base font-medium focus-visible:ring-primary shadow-inner"
                value={sessionSettings.title}
                onChange={(e) => setSessionSettings({...sessionSettings, title: e.target.value})}
              />
            </div>

            <div className="space-y-5">
              <Label className="font-bold text-base tracking-tight">Visibility & Audience</Label>
              <RadioGroup 
                value={sessionSettings.privacy} 
                onValueChange={(val: "public" | "private") => setSessionSettings({...sessionSettings, privacy: val})}
                className="grid grid-cols-2 gap-4"
              >
                <div className={cn(
                  "flex items-center space-x-3 p-4 rounded-2xl border-2 transition-all cursor-pointer",
                  sessionSettings.privacy === "public" ? "border-primary bg-primary/5" : "border-slate-100 bg-slate-50"
                )}>
                  <RadioGroupItem value="public" id="p-public" className="sr-only" />
                  <Label htmlFor="p-public" className="flex-1 cursor-pointer flex items-center gap-3">
                    <Globe className={cn("h-5 w-5", sessionSettings.privacy === "public" ? "text-primary" : "text-slate-400")} />
                    <span className="font-bold text-sm">Public Hub</span>
                  </Label>
                </div>
                <div className={cn(
                  "flex items-center space-x-3 p-4 rounded-2xl border-2 transition-all cursor-pointer",
                  sessionSettings.privacy === "private" ? "border-primary bg-primary/5" : "border-slate-100 bg-slate-50"
                )}>
                  <RadioGroupItem value="private" id="p-private" className="sr-only" />
                  <Label htmlFor="p-private" className="flex-1 cursor-pointer flex items-center gap-3">
                    <Lock className={cn("h-5 w-5", sessionSettings.privacy === "private" ? "text-primary" : "text-slate-400")} />
                    <span className="font-bold text-sm">Restricted</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-5 pt-4 border-t border-slate-100">
              <Label className="font-bold text-base tracking-tight">Broadcasting Permissions</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/50">
                  <div className="space-y-0.5">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Chat Feed</Label>
                    <p className="text-[10px] text-muted-foreground">Enabled</p>
                  </div>
                  <Switch 
                    checked={sessionSettings.enableChat} 
                    onCheckedChange={(val) => setSessionSettings({...sessionSettings, enableChat: val})} 
                    className="data-[state=checked]:bg-primary scale-90"
                  />
                </div>
                <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/50">
                  <div className="space-y-0.5">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Audio Input</Label>
                    <p className="text-[10px] text-muted-foreground">Mic Allowed</p>
                  </div>
                  <Switch 
                    checked={sessionSettings.allowMic} 
                    onCheckedChange={(val) => setSessionSettings({...sessionSettings, allowMic: val})} 
                    className="data-[state=checked]:bg-primary scale-90"
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="p-8 bg-slate-50 border-t border-slate-100 gap-4">
            <Button variant="ghost" onClick={() => setShowGoLiveModal(false)} className="rounded-2xl font-bold h-12 px-8">Cancel</Button>
            <Button onClick={handleStartSession} className="rounded-2xl px-12 h-14 font-bold gap-3 shadow-xl flex-1 text-base">
              <Radio className="h-5 w-5" /> Start Broadcast
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
