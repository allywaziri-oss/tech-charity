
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
  ChevronRight,
  Loader2,
  Volume2,
  VolumeX,
  Maximize,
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

const ReactPlayer = dynamic(() => import('react-player/lazy'), { ssr: false })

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

export default function RealTimeLivePage() {
  const db = useFirestore()
  const { user, isUserLoading } = useUser()
  const [activeSessionId, setActiveSessionId] = React.useState<string | null>(null)
  const [showGoLiveModal, setShowGoLiveModal] = React.useState(false)
  
  const playerRef = React.useRef<any>(null)
  const [isMuted, setIsMuted] = React.useState(false)
  const [playedSeconds, setPlayedSeconds] = React.useState(0)
  const [duration, setDuration] = React.useState(0)
  const [isReady, setIsReady] = React.useState(false)

  const [sessionSettings, setSessionSettings] = React.useState({
    title: "",
    description: "",
    videoUrl: "",
    privacy: "public",
    audienceGroup: "",
    enableChat: true,
  })

  const sessionDocRef = useMemoFirebase(() => (activeSessionId && user) ? doc(db, "live_sessions", activeSessionId) : null, [db, activeSessionId, user])
  const { data: sessionData } = useDoc<LiveSession>(sessionDocRef)

  const messagesQuery = useMemoFirebase(() => (activeSessionId && user) ? query(
    collection(db, "live_sessions", activeSessionId, "messages"),
    orderBy("timestamp", "asc")
  ) : null, [db, activeSessionId, user])
  const { data: messages } = useCollection<Message>(messagesQuery)

  const allSessionsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(db, "live_sessions"), where("status", "==", "live"));
  }, [db, user])
  const { data: availableSessions } = useCollection<LiveSession>(allSessionsQuery)

  const [newMessage, setNewMessage] = React.useState("")
  const chatEndRef = React.useRef<HTMLDivElement>(null)

  const isHost = user && sessionData && user.uid === sessionData.instructorId

  React.useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  React.useEffect(() => {
    if (!isHost && sessionData?.playback && playerRef.current && isReady) {
      const { isPlaying, currentTime } = sessionData.playback
      const localTime = playerRef.current.getCurrentTime()
      if (Math.abs(localTime - currentTime) > 2.5) {
        playerRef.current.seekTo(currentTime, 'seconds')
      }
    }
  }, [sessionData?.playback, isHost, isReady])

  const handleStartSession = () => {
    if (!sessionSettings.title || !sessionSettings.videoUrl || !user) {
      toast({ title: "Configuration Required", description: "Title and Video URL are required.", variant: "destructive" })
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
        isMicDisabled: false,
        isCamDisabled: false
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
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !activeSessionId || !user || sessionData?.controls?.isChatDisabled) return

    const messageRef = collection(db, "live_sessions", activeSessionId, "messages")
    const payload = {
      userId: user.uid,
      userName: user.displayName || "Learner",
      userAvatar: user.photoURL || `https://picsum.photos/seed/${user.uid}/40/40`,
      text: newMessage,
      timestamp: serverTimestamp()
    }

    addDoc(messageRef, payload)
    setNewMessage("")
  }

  const togglePlay = () => {
    if (!isHost || !activeSessionId || !sessionData) return
    const updates = {
      "playback.isPlaying": !sessionData.playback.isPlaying,
      "playback.currentTime": playedSeconds,
      "playback.lastUpdated": new Date().toISOString()
    }
    updateDoc(doc(db, "live_sessions", activeSessionId), updates)
  }

  const handleSeek = (value: number[]) => {
    if (!isHost || !activeSessionId) return
    const newTime = value[0]
    setPlayedSeconds(newTime)
    playerRef.current?.seekTo(newTime, 'seconds')
    updateDoc(doc(db, "live_sessions", activeSessionId), {
      "playback.currentTime": newTime,
      "playback.lastUpdated": new Date().toISOString()
    })
  }

  if (activeSessionId && sessionData && sessionData.status === 'live') {
    return (
      <div className="flex flex-col h-[calc(100svh-4rem)] lg:h-[calc(100vh-4rem)] overflow-hidden bg-slate-950 text-white animate-in fade-in duration-500 text-left">
        <header className="h-14 border-b border-white/10 px-4 flex items-center justify-between bg-slate-900 shrink-0 z-50">
          <div className="flex items-center gap-3 truncate">
            <Radio className="h-4 w-4 text-primary animate-pulse shrink-0" />
            <h2 className="font-headline font-bold text-sm truncate">{sessionData.name}</h2>
          </div>
          <Button variant="destructive" size="sm" onClick={() => setActiveSessionId(null)} className="h-8 rounded-lg font-bold px-4 text-xs">
            <LogOut className="h-3.5 w-3.5 mr-2" /> {isHost ? "End" : "Leave"}
          </Button>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
          <main className="flex-1 bg-black flex flex-col overflow-hidden relative">
            <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
              <ReactPlayer
                ref={playerRef}
                url={sessionData.videoUrl}
                playing={sessionData.playback?.isPlaying ?? false}
                muted={isMuted}
                width="100%"
                height="100%"
                onReady={() => setIsReady(true)}
                onProgress={(s) => setPlayedSeconds(s.playedSeconds)}
                onDuration={setDuration}
              />
              {!isHost && <div className="absolute inset-0 z-10 bg-transparent" />}
            </div>

            <div className="bg-slate-900 border-t border-white/10 p-4 space-y-4 shrink-0">
              <div className="flex items-center gap-4">
                {isHost && (
                  <Button variant="ghost" size="icon" onClick={togglePlay} className="h-10 w-10 rounded-full hover:bg-white/10">
                    {sessionData.playback.isPlaying ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
                  </Button>
                )}
                <div className="flex-1">
                  <Slider 
                    value={[playedSeconds]} 
                    max={duration || 100} 
                    onValueChange={isHost ? handleSeek : undefined}
                    className={cn(!isHost && "pointer-events-none opacity-50")}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={() => setIsMuted(!isMuted)} className="h-10 w-10">
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </Button>
                </div>
              </div>
            </div>
          </main>

          <aside className="w-full lg:w-80 flex flex-col border-l border-white/10 bg-slate-900 shrink-0 h-[300px] lg:h-auto">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-headline font-bold text-xs flex items-center gap-2 uppercase tracking-widest text-white/60">
                <MessageSquare className="h-3.5 w-3.5" /> Discussion
              </h3>
            </div>
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages?.map((m) => (
                  <div key={m.id} className="flex gap-2">
                    <Avatar className="h-6 w-6 shrink-0">
                      <AvatarImage src={m.userAvatar} />
                      <AvatarFallback className="text-[8px]">{m.userName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-primary truncate">{m.userName}</p>
                      <p className="text-xs text-white/80 bg-white/5 p-2 rounded-xl mt-1 break-words">{m.text}</p>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            </ScrollArea>
            <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10 bg-black/40 flex gap-2">
              <Input 
                placeholder="Message..." 
                className="bg-white/5 border-white/10 h-10 text-xs rounded-xl"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                disabled={sessionData.controls.isChatDisabled}
              />
              <Button type="submit" size="icon" className="h-10 w-10 rounded-xl" disabled={!newMessage.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </aside>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] relative pb-20 space-y-12 text-left px-2 sm:px-0">
      <div className="space-y-2 animate-in fade-in duration-500">
        <h1 className="text-3xl lg:text-4xl font-headline font-bold tracking-tight">Watch Party</h1>
        <p className="text-muted-foreground text-sm">Synchronized broadcast hubs for real-time learning.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-2xl rounded-[2rem] overflow-hidden bg-white group cursor-pointer" onClick={() => setShowGoLiveModal(true)}>
            <div className="relative aspect-[16/7]">
              <Image src="https://picsum.photos/seed/streaming/1200/500" alt="Live Hub" fill className="object-cover" data-ai-hint="streaming background" />
              <div className="absolute inset-0 bg-black/60" />
              <div className="absolute bottom-8 left-8 space-y-3">
                <h2 className="text-2xl font-headline font-bold text-white">Start New Hub</h2>
                <Button className="rounded-xl h-12 px-8 font-bold gap-2">
                  <Plus className="h-4 w-4" /> Initialize Hub
                </Button>
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            <h3 className="text-lg font-headline font-bold flex items-center gap-2">
              <Monitor className="h-4 w-4 text-primary" /> Active Broadcasts
            </h3>
            {/* Horizontal Scroll on Mobile */}
            <div className="flex lg:grid lg:grid-cols-2 gap-4 overflow-x-auto lg:overflow-x-visible pb-4 lg:pb-0 scrollbar-hide snap-x snap-mandatory">
              {availableSessions?.map(session => (
                <Card key={session.id} className="min-w-[80vw] lg:min-w-0 snap-center border-none shadow-sm rounded-2xl bg-white overflow-hidden p-6 space-y-4">
                  <Badge variant="secondary" className="bg-primary/10 text-primary border-none text-[10px] font-bold">LIVE NOW</Badge>
                  <h4 className="font-headline font-bold text-lg truncate">{session.name}</h4>
                  <Button onClick={() => setActiveSessionId(session.id)} className="w-full rounded-xl gap-2 font-bold h-11">
                    Join Hub <ChevronRight className="h-4 w-4" />
                  </Button>
                </Card>
              ))}
              {availableSessions?.length === 0 && (
                <div className="w-full py-12 text-center border-2 border-dashed rounded-3xl bg-slate-50">
                  <Video className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-slate-400 text-sm font-medium">No active hubs found.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showGoLiveModal} onOpenChange={setShowGoLiveModal}>
        <DialogContent className="max-w-md rounded-[32px] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-8 bg-slate-50 border-b">
            <DialogTitle className="text-2xl font-headline font-bold">Configure Hub</DialogTitle>
          </DialogHeader>
          <div className="p-8 space-y-6">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Title</Label>
                <Input placeholder="e.g. Workshop sync" className="h-11 rounded-xl bg-slate-50 border-none px-4" value={sessionSettings.title} onChange={(e) => setSessionSettings({...sessionSettings, title: e.target.value})} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Video URL</Label>
                <Input placeholder="YouTube or MP4 link..." className="h-11 rounded-xl bg-slate-50 border-none px-4" value={sessionSettings.videoUrl} onChange={(e) => setSessionSettings({...sessionSettings, videoUrl: e.target.value})} />
              </div>
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between p-3 rounded-xl border bg-slate-50">
                  <Label className="text-xs font-bold">Privacy</Label>
                  <Select value={sessionSettings.privacy} onValueChange={(val: any) => setSessionSettings({...sessionSettings, privacy: val})}>
                    <SelectTrigger className="w-28 h-8 rounded-lg border-none bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="private">Targeted</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {sessionSettings.privacy === "private" && (
                  <div className="space-y-1.5 animate-in slide-in-from-top-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Select Audience</Label>
                    <Select value={sessionSettings.audienceGroup} onValueChange={(val) => setSessionSettings({...sessionSettings, audienceGroup: val})}>
                      <SelectTrigger className="h-10 rounded-xl bg-slate-50 border-none"><SelectValue placeholder="Select group..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="staff">Technical Staff</SelectItem>
                        <SelectItem value="new">New Hires</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="flex items-center justify-between p-3 rounded-xl border bg-slate-50">
                  <Label className="text-xs font-bold">Enable Chat</Label>
                  <Switch checked={sessionSettings.enableChat} onCheckedChange={(val) => setSessionSettings({...sessionSettings, enableChat: val})} />
                </div>
              </div>
            </div>
            <DialogFooter className="gap-2 pt-2">
              <Button variant="ghost" onClick={() => setShowGoLiveModal(false)} className="rounded-xl h-11 flex-1 font-bold">Cancel</Button>
              <Button onClick={handleStartSession} className="rounded-xl h-11 flex-[2] font-bold shadow-lg">Launch Hub</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
