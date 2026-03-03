
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { 
  Video, 
  Trophy, 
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
  MoreHorizontal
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
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

// --- Types ---

type Message = {
  id: string
  user: string
  avatar: string
  text: string
  timestamp: string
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

// --- Mock Data ---

const INITIAL_AUDIENCES = [
  { id: "aud-1", name: "New Hires" },
  { id: "aud-2", name: "Senior Leadership" },
  { id: "aud-3", name: "Technical Staff" },
]

const MOCK_PARTICIPANTS: Participant[] = [
  { id: "host", name: "John Smith (You)", avatar: "https://picsum.photos/seed/host/40/40", isMicOn: true, isCamOn: true },
]

const MOCK_CHAT: Message[] = [
  { id: "1", user: "Alice Chen", avatar: "https://picsum.photos/seed/u1/40/40", text: "Ready to start the workshop!", timestamp: "4:00 PM" },
  { id: "2", user: "Marco Ross", avatar: "https://picsum.photos/seed/u2/40/40", text: "Is there a recording available later?", timestamp: "4:01 PM" },
]

export default function StudentLivePage() {
  const [isLive, setIsLive] = React.useState(false)
  const [showGoLiveModal, setShowGoLiveModal] = React.useState(false)
  const [sessionSettings, setSessionSettings] = React.useState<SessionSettings>({
    title: "",
    description: "",
    privacy: "public",
    audienceGroup: "",
    enableChat: true,
    allowMic: true,
    allowCam: true,
  })

  // Live Session State
  const [participants, setParticipants] = React.useState<Participant[]>(MOCK_PARTICIPANTS)
  const [messages, setMessages] = React.useState<Message[]>(MOCK_CHAT)
  const [newMessage, setNewMessage] = React.useState("")
  const [isMicMuted, setIsMicMuted] = React.useState(false)
  const [isCamOff, setIsCamOff] = React.useState(false)
  const [isOrganizerMuteAll, setIsOrganizerMuteAll] = React.useState(false)
  const [isOrganizerCamDisable, setIsOrganizerCamDisable] = React.useState(false)
  const [isChatDisabled, setIsChatDisabled] = React.useState(false)

  const chatEndRef = React.useRef<HTMLDivElement>(null)

  // Auto-scroll chat
  React.useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleStartSession = () => {
    if (!sessionSettings.title) {
      toast({ title: "Title Required", description: "Please enter a session title.", variant: "destructive" })
      return
    }
    if (sessionSettings.privacy === 'private' && !sessionSettings.audienceGroup) {
      toast({ title: "Selection Required", description: "Please select an audience for private sessions.", variant: "destructive" })
      return
    }
    setShowGoLiveModal(false)
    setIsLive(true)
    toast({ title: "Session Live", description: "Your broadcast has started." })
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || isChatDisabled) return
    const msg: Message = {
      id: Date.now().toString(),
      user: "John Smith",
      avatar: "https://picsum.photos/seed/host/40/40",
      text: newMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    setMessages(prev => [...prev, msg])
    setNewMessage("")
  }

  const addMockParticipant = () => {
    const id = Date.now().toString()
    const names = ["Sarah J.", "David M.", "Elena V.", "Mark T.", "Chris P.", "Lara K."]
    const name = names[Math.floor(Math.random() * names.length)]
    const newPart: Participant = {
      id,
      name,
      avatar: `https://picsum.photos/seed/${id}/40/40`,
      isMicOn: !isOrganizerMuteAll,
      isCamOn: !isOrganizerCamDisable
    }
    setParticipants(prev => [...prev, newPart])
    setMessages(prev => [...prev, {
      id: `join-${id}`,
      user: "System",
      avatar: "",
      text: `${name} has joined the session.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }])
  }

  const endSession = () => {
    setIsLive(false)
    setParticipants(MOCK_PARTICIPANTS)
    setMessages(MOCK_CHAT)
    toast({ title: "Session Ended", description: "The live broadcast has been concluded." })
  }

  if (isLive) {
    return (
      <div className="flex flex-col h-[calc(100svh-4rem)] lg:h-[calc(100vh-4rem)] overflow-hidden bg-slate-950 text-white animate-in fade-in duration-500">
        {/* Header */}
        <header className="h-16 lg:h-20 border-b border-white/10 px-4 lg:px-8 flex items-center justify-between bg-slate-900/80 backdrop-blur-xl shrink-0 z-50">
          <div className="flex items-center gap-3 lg:gap-5 overflow-hidden">
            <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-xl bg-destructive flex items-center justify-center animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.4)] shrink-0">
              <Radio className="h-4 w-4 lg:h-5 lg:w-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="font-headline font-bold text-sm lg:text-xl leading-tight text-white truncate">{sessionSettings.title}</h2>
              <div className="flex items-center gap-2 lg:gap-3 mt-0.5 lg:mt-1">
                <p className="text-[8px] lg:text-[10px] text-white/50 uppercase tracking-[0.1em] lg:tracking-[0.2em] font-bold">John Smith</p>
                <div className="h-0.5 w-0.5 lg:h-1 lg:w-1 rounded-full bg-white/20" />
                <p className="text-[8px] lg:text-[10px] text-primary uppercase tracking-[0.1em] lg:tracking-[0.2em] font-bold">{participants.length} LIVE</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 lg:gap-4 shrink-0">
             <Badge variant="outline" className="hidden sm:flex border-white/10 bg-white/5 text-white/70 h-8 px-4 font-bold tracking-wider">
               {sessionSettings.privacy === 'public' ? <Globe className="h-3.5 w-3.5 mr-2" /> : <Lock className="h-3.5 w-3.5 mr-2" />}
               {sessionSettings.privacy.toUpperCase()}
             </Badge>
             <Button variant="destructive" size="sm" onClick={endSession} className="rounded-xl lg:rounded-2xl font-bold gap-2 h-9 lg:h-10 px-4 lg:px-6 shadow-lg shadow-destructive/20 hover:scale-105 transition-all text-xs lg:text-sm">
               <LogOut className="h-3.5 w-3.5 lg:h-4 lg:w-4" /> End
             </Button>
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden relative">
          {/* Video Grid */}
          <main className="flex-1 p-4 lg:p-8 overflow-y-auto custom-scrollbar-dark bg-slate-950">
            <div className={cn(
              "grid gap-4 lg:gap-6 h-full content-start",
              participants.length === 1 ? "grid-cols-1 max-w-4xl mx-auto" : 
              participants.length === 2 ? "grid-cols-1 md:grid-cols-2" :
              participants.length <= 4 ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-3"
            )}>
              {participants.map((p) => (
                <div key={p.id} className="relative aspect-video rounded-2xl lg:rounded-[32px] bg-slate-900/50 overflow-hidden border border-white/5 group shadow-2xl transition-all hover:border-primary/40 ring-1 ring-white/5">
                  {(p.id === 'host' ? !isCamOff : p.isCamOn && !isOrganizerCamDisable) ? (
                    <div className="w-full h-full relative">
                       <Image 
                        src={`https://picsum.photos/seed/vid-${p.id}/800/450`} 
                        alt={p.name} 
                        fill 
                        className="object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/20 backdrop-blur-sm">
                      <Avatar className="h-16 w-16 lg:h-24 lg:w-24 border-2 lg:border-4 border-white/10 ring-4 lg:ring-8 ring-slate-900/50">
                        <AvatarImage src={p.avatar} />
                        <AvatarFallback className="bg-slate-700 text-lg lg:text-2xl font-bold">{p.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="mt-4 lg:mt-6 flex items-center gap-2 lg:gap-3 text-white/30">
                        <VideoOff className="h-4 w-4 lg:h-6 lg:w-6" />
                        <span className="text-[8px] lg:text-[10px] font-bold uppercase tracking-[0.2em] lg:tracking-[0.3em]">Encrypted</span>
                      </div>
                    </div>
                  )}
                  <div className="absolute bottom-4 left-4 lg:bottom-6 lg:left-6 flex items-center gap-2 lg:gap-3">
                    <div className="bg-black/40 backdrop-blur-xl border border-white/10 text-[9px] lg:text-[11px] font-bold py-1.5 lg:py-2 px-3 lg:px-4 rounded-xl lg:rounded-2xl flex items-center gap-2">
                      <div className="h-1 w-1 lg:h-1.5 lg:w-1.5 rounded-full bg-primary" />
                      {p.name}
                    </div>
                    {(p.id === 'host' ? isMicMuted : !p.isMicOn || isOrganizerMuteAll) ? (
                      <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-xl lg:rounded-2xl bg-destructive/90 backdrop-blur-md flex items-center justify-center text-white shadow-xl border border-white/10">
                        <MicOff className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                      </div>
                    ) : (
                      <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-xl lg:rounded-2xl bg-primary/90 backdrop-blur-md flex items-center justify-center text-white shadow-xl border border-white/10">
                        <Mic className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              <button 
                onClick={addMockParticipant}
                className="aspect-video rounded-2xl lg:rounded-[32px] border-2 border-dashed border-white/10 flex flex-col items-center justify-center hover:bg-white/5 transition-all group hover:border-primary/40 hover:scale-[1.02] duration-300"
              >
                <div className="h-10 w-10 lg:h-16 lg:w-16 rounded-2xl lg:rounded-3xl bg-white/5 flex items-center justify-center mb-2 lg:mb-4 group-hover:bg-primary/20 transition-all group-hover:rotate-12">
                  <UserPlus className="h-5 w-5 lg:h-8 lg:w-8 text-white/20 group-hover:text-primary transition-colors" />
                </div>
                <p className="text-[8px] lg:text-[10px] font-bold text-white/20 uppercase tracking-[0.2em] lg:tracking-[0.3em] group-hover:text-white transition-colors">Add User</p>
              </button>
            </div>
          </main>

          {/* Chat Sidebar */}
          <aside className="hidden lg:flex w-[380px] xl:w-[420px] flex-col border-l border-white/10 bg-slate-900 shrink-0 shadow-2xl z-40">
            <div className="p-6 xl:p-8 border-b border-white/10 flex items-center justify-between bg-slate-950/40 backdrop-blur-md">
              <h3 className="font-headline font-bold text-lg flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-primary" /> Session Feed
              </h3>
              <Badge variant="secondary" className="bg-white/5 text-white/50 border-none px-3 h-7 font-mono font-bold">
                {messages.length}
              </Badge>
            </div>
            
            <ScrollArea className="flex-1 px-4 xl:px-6 py-6 xl:py-8">
              <div className="space-y-6 xl:space-y-8">
                {messages.map((m) => (
                  <div key={m.id} className="flex gap-4 xl:gap-5 animate-in slide-in-from-right-4 duration-300">
                    {m.user !== "System" && (
                      <Avatar className="h-8 w-8 xl:h-10 xl:w-10 shrink-0 border border-white/10 shadow-lg">
                        <AvatarImage src={m.avatar} />
                        <AvatarFallback className="bg-slate-700">{m.user.charAt(0)}</AvatarFallback>
                      </Avatar>
                    )}
                    <div className="min-w-0 flex-1">
                      {m.user === "System" ? (
                         <div className="flex items-center gap-3 py-2">
                           <div className="flex-1 h-px bg-white/5" />
                           <p className="text-[8px] xl:text-[9px] text-white/20 font-bold uppercase tracking-[0.2em] xl:tracking-[0.3em] whitespace-nowrap">{m.text}</p>
                           <div className="flex-1 h-px bg-white/5" />
                         </div>
                      ) : (
                        <div className="space-y-1.5 xl:space-y-2">
                          <div className="flex items-center gap-2 xl:gap-3">
                            <span className="text-[10px] xl:text-xs font-bold text-primary">{m.user}</span>
                            <span className="text-[9px] xl:text-[10px] text-white/20 font-medium">{m.timestamp}</span>
                          </div>
                          <div className="bg-white/5 backdrop-blur-sm rounded-xl xl:rounded-[24px] p-3 xl:p-4 text-[13px] xl:text-sm text-white/80 leading-relaxed rounded-tl-none border border-white/5">
                            {m.text}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            </ScrollArea>

            <div className="p-6 xl:p-8 border-t border-white/10 bg-black/60 backdrop-blur-xl">
              {isChatDisabled ? (
                <div className="p-4 xl:p-6 bg-destructive/5 border border-destructive/10 rounded-xl xl:rounded-[24px] text-center flex flex-col items-center justify-center gap-2 xl:gap-3">
                  <Lock className="h-5 w-5 xl:h-6 xl:w-6 text-destructive/40" />
                  <p className="text-[8px] xl:text-[10px] font-bold text-destructive uppercase tracking-[0.3em] xl:tracking-[0.4em]">Chat Locked</p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="flex gap-3 xl:gap-4">
                  <Input 
                    placeholder="Message..." 
                    className="bg-white/5 border-white/5 h-12 xl:h-14 rounded-lg xl:rounded-[20px] focus-visible:ring-1 focus-visible:ring-primary text-white pl-4 xl:pl-6 shadow-inner text-sm"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <button type="submit" className="h-12 xl:h-14 w-12 xl:w-14 shrink-0 rounded-lg xl:rounded-[20px] bg-primary flex items-center justify-center shadow-2xl shadow-primary/40 hover:scale-105 transition-all">
                    <Send className="h-4 w-4 xl:h-5 xl:w-5 text-white" />
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>

        {/* Controls Overlay */}
        <footer className="h-20 lg:h-28 border-t border-white/10 bg-slate-900/95 backdrop-blur-3xl px-4 lg:px-12 flex items-center justify-between shrink-0 z-50 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-2 lg:gap-4">
            <Button 
              variant={isMicMuted ? "destructive" : "secondary"} 
              size="icon" 
              className="h-10 w-10 lg:h-14 lg:w-14 rounded-xl transition-all active:scale-90 shadow-lg"
              onClick={() => setIsMicMuted(!isMicMuted)}
            >
              {isMicMuted ? <MicOff className="h-5 w-5 lg:h-6 lg:w-6" /> : <Mic className="h-5 w-5 lg:h-6 lg:w-6" />}
            </Button>
            <Button 
              variant={isCamOff ? "destructive" : "secondary"} 
              size="icon" 
              className="h-10 w-10 lg:h-14 lg:w-14 rounded-xl transition-all active:scale-90 shadow-lg"
              onClick={() => setIsCamOff(!isCamOff)}
            >
              {isCamOff ? <VideoOff className="h-5 w-5 lg:h-6 lg:w-6" /> : <Video className="h-5 w-5 lg:h-6 lg:w-6" />}
            </Button>
          </div>

          <div className="hidden lg:flex items-center gap-6 xl:gap-10 bg-black/40 px-6 xl:px-10 py-3 xl:py-4 rounded-[40px] border border-white/10 shadow-inner ring-1 ring-white/5">
             <div className="flex items-center gap-4 pr-6 xl:pr-10 border-r border-white/10">
                <div className="space-y-1">
                  <Label className="text-[8px] xl:text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Global Mic</Label>
                  <p className="text-[10px] xl:text-[11px] text-white/60 font-bold">{isOrganizerMuteAll ? "LOCKED" : "ON"}</p>
                </div>
                <Switch 
                  checked={!isOrganizerMuteAll} 
                  onCheckedChange={(val) => setIsOrganizerMuteAll(!val)} 
                  className="data-[state=checked]:bg-primary scale-90"
                />
             </div>
             <div className="flex items-center gap-4 pr-6 xl:pr-10 border-r border-white/10">
                <div className="space-y-1">
                  <Label className="text-[8px] xl:text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Cameras</Label>
                  <p className="text-[10px] xl:text-[11px] text-white/60 font-bold">{isOrganizerCamDisable ? "LOCKED" : "ON"}</p>
                </div>
                <Switch 
                  checked={!isOrganizerCamDisable} 
                  onCheckedChange={(val) => setIsOrganizerCamDisable(!val)}
                  className="data-[state=checked]:bg-primary scale-90"
                />
             </div>
             <div className="flex items-center gap-4">
                <div className="space-y-1">
                  <Label className="text-[8px] xl:text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Chat</Label>
                  <p className="text-[10px] xl:text-[11px] text-white/60 font-bold">{isChatDisabled ? "LOCKED" : "ON"}</p>
                </div>
                <Switch 
                  checked={!isChatDisabled} 
                  onCheckedChange={(val) => setIsChatDisabled(!val)}
                  className="data-[state=checked]:bg-primary scale-90"
                />
             </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            <Button variant="ghost" size="icon" className="h-10 w-10 lg:h-14 lg:w-14 text-white/30 hover:text-white rounded-xl hover:bg-white/5 transition-colors">
              <Settings2 className="h-5 w-5 lg:h-7 lg:w-7" />
            </Button>
            <Button variant="ghost" size="icon" className="h-10 w-10 lg:h-14 lg:w-14 text-white/30 hover:text-white rounded-xl hover:bg-white/5 transition-colors">
              <Shield className="h-5 w-5 lg:h-7 lg:w-7" />
            </Button>
          </div>
        </footer>

        <style jsx global>{`
          .custom-scrollbar-dark::-webkit-scrollbar { width: 6px; }
          .custom-scrollbar-dark::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
        `}</style>
      </div>
    )
  }

  return (
    <div className="space-y-8 lg:space-y-12 animate-in fade-in duration-500 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 lg:gap-8">
        <div>
          <h1 className="text-3xl lg:text-5xl font-headline font-bold text-foreground leading-none tracking-tight">Live Hub</h1>
          <p className="text-muted-foreground mt-3 lg:mt-4 text-base lg:text-xl font-medium max-w-2xl leading-relaxed">Join active workshops or initialize your own broadcast segment.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl lg:rounded-2xl h-11 lg:h-14 px-5 lg:px-8 gap-3 border-slate-200 shadow-sm bg-white font-bold hover:bg-slate-50 text-xs lg:text-sm">
            <Clock className="h-4 w-4 lg:h-5 lg:w-5 text-primary" /> History
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-8 space-y-8 lg:space-y-10">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3 lg:h-4 lg:w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
              <span className="relative inline-flex rounded-full h-full w-full bg-destructive"></span>
            </span>
            <h2 className="text-2xl lg:text-3xl font-headline font-bold text-foreground">Featured Sessions</h2>
          </div>
          
          <Card className="border-none shadow-2xl rounded-3xl lg:rounded-[48px] overflow-hidden group bg-white border border-slate-50 transition-all hover:shadow-primary/5">
            <div className="relative aspect-[16/9]">
              <Image src="https://picsum.photos/seed/live/1200/675" alt="Live Now" fill className="object-cover transition-transform duration-1000 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="absolute top-4 left-4 lg:top-10 lg:left-10 flex gap-2 lg:gap-4">
                <Badge className="bg-destructive border-none text-white px-3 lg:px-5 py-1.5 lg:py-2 font-bold text-[9px] lg:text-xs tracking-[0.2em] shadow-lg shadow-destructive/40">LIVE</Badge>
                <Badge className="bg-black/40 border-none text-white backdrop-blur-xl px-3 lg:px-5 py-1.5 lg:py-2 font-bold text-[9px] lg:text-xs flex gap-2 lg:gap-3 shadow-lg">
                  <Users className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-primary" /> 1.2k
                </Badge>
              </div>
              <div className="absolute bottom-6 left-6 right-6 lg:bottom-12 lg:left-12 lg:right-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 lg:gap-10">
                  <div className="space-y-2 lg:space-y-4 max-w-xl">
                    <Badge variant="secondary" className="bg-primary/20 text-white border-none font-bold uppercase tracking-[0.2em] lg:tracking-[0.3em] text-[8px] lg:text-[10px] px-3 lg:px-4 py-1 lg:py-1.5 backdrop-blur-md">Professional Workshop</Badge>
                    <h3 className="text-2xl lg:text-5xl font-headline font-bold text-white leading-tight">Fullstack Architecture for Global Impact</h3>
                    <div className="flex items-center gap-3 lg:gap-4 text-white/80">
                      <Avatar className="h-8 w-8 lg:h-10 lg:w-10 border-2 border-white/20">
                        <AvatarImage src="https://picsum.photos/seed/instr/40/40" />
                      </Avatar>
                      <span className="font-bold text-sm lg:text-lg tracking-tight">Dr. Sarah Jenkins</span>
                    </div>
                  </div>
                  <Button onClick={() => setIsLive(true)} className="rounded-2xl lg:rounded-[28px] bg-primary hover:bg-primary/90 text-white font-bold h-12 lg:h-16 px-8 lg:px-12 gap-3 lg:gap-4 shadow-[0_20px_50px_rgba(135,191,25,0.4)] text-base lg:text-xl hover:scale-105 transition-all">
                    <Play className="h-5 w-5 lg:h-6 lg:w-6 fill-current" /> Join Room
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-8 lg:space-y-12">
          <div className="flex items-center gap-3">
             <Clock className="h-5 w-5 lg:h-6 lg:w-6 text-primary" />
             <h2 className="text-2xl lg:text-3xl font-headline font-bold text-foreground">Schedule</h2>
          </div>
          <div className="space-y-4 lg:space-y-6">
            {[
              { title: "AI Ethics Panel", time: "Tomorrow, 2:00 PM", type: "Webinar", color: "text-orange-500" },
              { title: "React 19 Deep Dive", time: "Wed, 10:00 AM", type: "Workshop", color: "text-blue-500" },
            ].map((event, i) => (
              <Card key={i} className="border-none shadow-sm rounded-2xl lg:rounded-[32px] bg-white p-6 lg:p-8 hover:bg-slate-50 transition-all cursor-pointer group border border-slate-50">
                <div className="flex justify-between items-start gap-4">
                   <div className="space-y-2">
                     <Badge variant="outline" className={cn("text-[8px] lg:text-[9px] uppercase font-bold tracking-[0.2em] border-slate-200", event.color)}>{event.type}</Badge>
                     <h5 className="text-lg lg:text-xl font-bold leading-tight group-hover:text-primary transition-colors">{event.title}</h5>
                     <p className="text-[10px] lg:text-sm text-muted-foreground flex items-center gap-2 font-medium">
                       <Clock className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-primary" /> {event.time}
                     </p>
                   </div>
                   <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full bg-slate-100 group-hover:bg-primary group-hover:text-white transition-all">
                    <Plus className="h-4 w-4" />
                   </Button>
                </div>
              </Card>
            ))}
          </div>

          <Card className="border-none shadow-2xl rounded-3xl lg:rounded-[48px] bg-slate-900 text-white overflow-hidden relative group">
             <div className="p-8 lg:p-12 space-y-6 lg:space-y-8 relative z-10">
                <div className="h-12 w-12 lg:h-16 lg:w-16 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/20 group-hover:rotate-12 transition-transform duration-500">
                  <Video className="h-6 w-6 lg:h-8 lg:w-8" />
                </div>
                <div className="space-y-2 lg:space-y-4">
                  <h4 className="text-2xl lg:text-3xl font-headline font-bold tracking-tight">Start Broadcast</h4>
                  <p className="text-sm lg:text-lg text-white/60 leading-relaxed font-medium">Create a private space for your group segment.</p>
                </div>
                <Button onClick={() => setShowGoLiveModal(true)} variant="secondary" className="w-full h-12 lg:h-16 rounded-xl lg:rounded-[24px] font-bold gap-3 text-sm lg:text-lg hover:bg-white transition-all shadow-2xl">
                  Configure <ChevronRight className="h-5 w-5" />
                </Button>
             </div>
             <div className="absolute top-0 right-0 w-32 lg:w-40 h-32 lg:h-40 bg-primary/20 rounded-full blur-[80px] lg:blur-[100px] -mr-16 lg:-mr-20 -mt-16 lg:-mt-20 pointer-events-none" />
          </Card>
        </div>
      </div>

      {/* Floating Go Live Button */}
      <div className="fixed bottom-6 right-6 lg:bottom-12 lg:right-12 z-[100] animate-in slide-in-from-bottom-12 duration-1000">
        <Button 
          onClick={() => setShowGoLiveModal(true)}
          className="h-16 w-16 lg:h-24 lg:w-24 rounded-2xl lg:rounded-[36px] shadow-[0_30px_60px_rgba(135,191,25,0.5)] p-0 transition-all hover:scale-110 active:scale-95 bg-primary hover:bg-primary/90 border-4 lg:border-8 border-white group relative overflow-hidden"
        >
          <Radio className="h-6 w-6 lg:h-10 lg:w-10 text-white group-hover:scale-110 transition-transform" />
          <span className="absolute -top-0.5 -right-0.5 lg:-top-1 lg:-right-1 flex h-4 w-4 lg:h-6 lg:w-6">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-full w-full bg-white border-2 lg:border-4 border-primary"></span>
          </span>
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
        </Button>
      </div>

      {/* Go Live Modal */}
      <Dialog open={showGoLiveModal} onOpenChange={setShowGoLiveModal}>
        <DialogContent className="max-w-2xl rounded-3xl lg:rounded-[56px] p-0 overflow-hidden border-none shadow-2xl bg-white w-[95vw] lg:w-full">
          <DialogHeader className="p-8 lg:p-12 bg-slate-50 border-b border-slate-100">
            <div className="flex items-center gap-4 lg:gap-6 mb-2 lg:mb-4">
              <div className="h-10 w-10 lg:h-14 lg:w-14 rounded-2xl bg-primary flex items-center justify-center text-white shadow-xl">
                <Radio className="h-5 w-5 lg:h-7 lg:w-7" />
              </div>
              <DialogTitle className="text-2xl lg:text-4xl font-headline font-bold tracking-tight">Configure Stream</DialogTitle>
            </div>
            <DialogDescription className="text-muted-foreground text-sm lg:text-lg font-medium leading-relaxed">Set visibility and controls for your broadcast.</DialogDescription>
          </DialogHeader>

          <div className="p-8 lg:p-12 space-y-8 lg:space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar">
            <div className="space-y-3 lg:space-y-4">
              <Label className="font-bold text-base lg:text-lg tracking-tight px-1">Session Title</Label>
              <Input 
                placeholder="e.g. Next.js 15 Masterclass" 
                className="h-12 lg:h-16 rounded-xl lg:rounded-[24px] bg-slate-50 border-none px-5 lg:px-8 text-base lg:text-xl font-medium focus-visible:ring-primary shadow-inner"
                value={sessionSettings.title}
                onChange={(e) => setSessionSettings({...sessionSettings, title: e.target.value})}
              />
            </div>

            <div className="space-y-6">
              <Label className="font-bold text-base lg:text-lg tracking-tight px-1">Visibility Settings</Label>
              <RadioGroup 
                value={sessionSettings.privacy} 
                onValueChange={(val: "public" | "private") => setSessionSettings({...sessionSettings, privacy: val})}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6"
              >
                <div className={cn(
                  "flex items-center space-x-3 p-4 lg:p-6 rounded-2xl lg:rounded-[32px] border-2 transition-all cursor-pointer shadow-sm",
                  sessionSettings.privacy === "public" ? "border-primary bg-primary/5 ring-2 ring-primary/5" : "border-slate-100 bg-slate-50"
                )}>
                  <RadioGroupItem value="public" id="p-public" className="sr-only" />
                  <Label htmlFor="p-public" className="flex-1 cursor-pointer flex items-center gap-4">
                    <div className={cn("h-10 w-10 lg:h-14 lg:w-14 rounded-xl lg:rounded-[20px] flex items-center justify-center transition-all", sessionSettings.privacy === "public" ? "bg-primary text-white" : "bg-white text-slate-400")}>
                      <Globe className="h-5 w-5 lg:h-6 lg:w-6" />
                    </div>
                    <div>
                      <p className="font-bold text-sm lg:text-base tracking-tight">Public</p>
                      <p className="text-[8px] lg:text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Global</p>
                    </div>
                  </Label>
                </div>
                <div className={cn(
                  "flex items-center space-x-3 p-4 lg:p-6 rounded-2xl lg:rounded-[32px] border-2 transition-all cursor-pointer shadow-sm",
                  sessionSettings.privacy === "private" ? "border-primary bg-primary/5 ring-2 ring-primary/5" : "border-slate-100 bg-slate-50"
                )}>
                  <RadioGroupItem value="private" id="p-private" className="sr-only" />
                  <Label htmlFor="p-private" className="flex-1 cursor-pointer flex items-center gap-4">
                    <div className={cn("h-10 w-10 lg:h-14 lg:w-14 rounded-xl lg:rounded-[20px] flex items-center justify-center transition-all", sessionSettings.privacy === "private" ? "bg-primary text-white" : "bg-white text-slate-400")}>
                      <Lock className="h-5 w-5 lg:h-6 lg:w-6" />
                    </div>
                    <div>
                      <p className="font-bold text-sm lg:text-base tracking-tight">Targeted</p>
                      <p className="text-[8px] lg:text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Audience</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>

              {/* DYNAMIC FIELD: Show only if privacy is private */}
              {sessionSettings.privacy === "private" && (
                <div className="animate-in slide-in-from-top-4 duration-500 space-y-6 pt-4">
                  <div className="space-y-2">
                    <Label className="text-[9px] lg:text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground px-1">Select Restricted Group</Label>
                    <Select onValueChange={(val) => setSessionSettings({...sessionSettings, audienceGroup: val})}>
                      <SelectTrigger className="h-12 lg:h-16 rounded-xl lg:rounded-[24px] bg-white shadow-xl border-slate-100 px-6 lg:px-8 text-base lg:text-lg font-medium">
                        <SelectValue placeholder="Pick audience segment..." />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl p-2 shadow-2xl border-none">
                        {INITIAL_AUDIENCES.map(aud => (
                          <SelectItem key={aud.id} value={aud.id} className="rounded-xl h-10 lg:h-12 font-medium">{aud.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="bg-slate-50 p-4 lg:p-6 rounded-2xl lg:rounded-[32px] border border-dashed border-slate-200 flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm lg:text-base font-bold">New Segment?</p>
                      <p className="text-[10px] lg:text-xs text-muted-foreground font-medium">Define a temporary audience.</p>
                    </div>
                    <Button variant="outline" size="sm" className="rounded-xl border-primary text-primary hover:bg-primary/5 font-bold h-9 lg:h-11 px-4 lg:px-6">
                      <Plus className="h-4 w-4 mr-2" /> New
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6 pt-6 border-t border-slate-100">
              <Label className="font-bold text-base lg:text-lg tracking-tight px-1">Initial Permissions</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
                <div className="flex items-center justify-between p-4 lg:p-6 rounded-2xl lg:rounded-[32px] border-2 border-slate-50 bg-slate-50/50">
                  <div className="space-y-0.5">
                    <Label className="text-[9px] lg:text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Live Chat</Label>
                    <p className="text-[10px] text-muted-foreground">Real-time chat.</p>
                  </div>
                  <Switch 
                    checked={sessionSettings.enableChat} 
                    onCheckedChange={(val) => setSessionSettings({...sessionSettings, enableChat: val})} 
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
                <div className="flex items-center justify-between p-4 lg:p-6 rounded-2xl lg:rounded-[32px] border-2 border-slate-50 bg-slate-50/50">
                  <div className="space-y-0.5">
                    <Label className="text-[9px] lg:text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Participant Audio</Label>
                    <p className="text-[10px] text-muted-foreground">Mic allowed.</p>
                  </div>
                  <Switch 
                    checked={sessionSettings.allowMic} 
                    onCheckedChange={(val) => setSessionSettings({...sessionSettings, allowMic: val})} 
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="p-8 lg:p-12 bg-slate-50 border-t border-slate-100 gap-4">
            <Button variant="ghost" onClick={() => setShowGoLiveModal(false)} className="rounded-xl lg:rounded-[24px] font-bold h-12 lg:h-16 px-8 text-sm lg:text-lg">Cancel</Button>
            <Button onClick={handleStartSession} className="rounded-xl lg:rounded-[24px] px-8 lg:px-12 h-12 lg:h-16 font-bold gap-3 lg:gap-4 shadow-2xl flex-1 text-base lg:text-xl">
              <Radio className="h-5 w-5 lg:h-6 lg:w-6" /> Start Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
