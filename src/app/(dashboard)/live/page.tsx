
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
        <header className="h-14 lg:h-16 border-b border-white/10 px-4 lg:px-6 flex items-center justify-between bg-slate-900/80 backdrop-blur-xl shrink-0 z-50">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="h-7 w-7 lg:h-8 lg:w-8 rounded-lg bg-destructive flex items-center justify-center animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.4)] shrink-0">
              <Radio className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="font-headline font-bold text-sm lg:text-base leading-tight text-white truncate">{sessionSettings.title}</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-[8px] lg:text-[9px] text-white/50 uppercase tracking-[0.1em] font-bold">John Smith</p>
                <div className="h-0.5 w-0.5 rounded-full bg-white/20" />
                <p className="text-[8px] lg:text-[9px] text-primary uppercase tracking-[0.1em] font-bold">{participants.length} LIVE</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
             <Badge variant="outline" className="hidden sm:flex border-white/10 bg-white/5 text-white/70 h-7 px-3 font-bold tracking-wider text-[10px]">
               {sessionSettings.privacy === 'public' ? <Globe className="h-3 w-3 mr-1.5" /> : <Lock className="h-3 w-3 mr-1.5" />}
               {sessionSettings.privacy.toUpperCase()}
             </Badge>
             <Button variant="destructive" size="sm" onClick={endSession} className="rounded-lg font-bold gap-2 h-8 px-4 shadow-lg shadow-destructive/20 hover:scale-105 transition-all text-xs">
               <LogOut className="h-3 w-3" /> End
             </Button>
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden relative">
          {/* Video Grid */}
          <main className="flex-1 p-3 lg:p-6 overflow-y-auto custom-scrollbar-dark bg-slate-950">
            <div className={cn(
              "grid gap-3 lg:gap-4 h-full content-start",
              participants.length === 1 ? "grid-cols-1 max-w-3xl mx-auto" : 
              participants.length === 2 ? "grid-cols-1 md:grid-cols-2" :
              participants.length <= 4 ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-3"
            )}>
              {participants.map((p) => (
                <div key={p.id} className="relative aspect-video rounded-xl lg:rounded-3xl bg-slate-900/50 overflow-hidden border border-white/5 group shadow-xl transition-all hover:border-primary/40 ring-1 ring-white/5">
                  {(p.id === 'host' ? !isCamOff : p.isCamOn && !isOrganizerCamDisable) ? (
                    <div className="w-full h-full relative">
                       <Image 
                        src={`https://picsum.photos/seed/vid-${p.id}/800/450`} 
                        alt={p.name} 
                        fill 
                        className="object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                        data-ai-hint="meeting participant"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/20 backdrop-blur-sm">
                      <Avatar className="h-12 w-12 lg:h-20 lg:w-20 border-2 border-white/10 ring-4 ring-slate-900/50">
                        <AvatarImage src={p.avatar} />
                        <AvatarFallback className="bg-slate-700 text-sm lg:text-xl font-bold">{p.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="mt-3 flex items-center gap-2 text-white/30">
                        <VideoOff className="h-3.5 w-3.5" />
                        <span className="text-[8px] lg:text-[9px] font-bold uppercase tracking-[0.2em]">Encrypted</span>
                      </div>
                    </div>
                  )}
                  <div className="absolute bottom-3 left-3 lg:bottom-5 lg:left-5 flex items-center gap-2">
                    <div className="bg-black/40 backdrop-blur-xl border border-white/10 text-[8px] lg:text-[10px] font-bold py-1 px-3 rounded-lg lg:rounded-xl flex items-center gap-1.5">
                      <div className="h-1 w-1 rounded-full bg-primary" />
                      {p.name}
                    </div>
                    {(p.id === 'host' ? isMicMuted : !p.isMicOn || isOrganizerMuteAll) ? (
                      <div className="h-7 w-7 lg:h-9 lg:w-9 rounded-lg lg:rounded-xl bg-destructive/90 backdrop-blur-md flex items-center justify-center text-white shadow-lg border border-white/10">
                        <MicOff className="h-3 w-3 lg:h-4 lg:w-4" />
                      </div>
                    ) : (
                      <div className="h-7 w-7 lg:h-9 lg:w-9 rounded-lg lg:rounded-xl bg-primary/90 backdrop-blur-md flex items-center justify-center text-white shadow-lg border border-white/10">
                        <Mic className="h-3 w-3 lg:h-4 lg:w-4" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              <button 
                onClick={addMockParticipant}
                className="aspect-video rounded-xl lg:rounded-3xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center hover:bg-white/5 transition-all group hover:border-primary/40 hover:scale-[1.02] duration-300"
              >
                <div className="h-9 w-9 lg:h-12 lg:w-12 rounded-lg lg:rounded-2xl bg-white/5 flex items-center justify-center mb-2 group-hover:bg-primary/20 transition-all group-hover:rotate-12">
                  <UserPlus className="h-4 w-4 lg:h-6 lg:w-6 text-white/20 group-hover:text-primary transition-colors" />
                </div>
                <p className="text-[7px] lg:text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] group-hover:text-white transition-colors">Add User</p>
              </button>
            </div>
          </main>

          {/* Chat Sidebar */}
          <aside className="hidden lg:flex w-[320px] xl:w-[380px] flex-col border-l border-white/10 bg-slate-900 shrink-0 shadow-2xl z-40">
            <div className="p-4 lg:p-6 border-b border-white/10 flex items-center justify-between bg-slate-950/40 backdrop-blur-md">
              <h3 className="font-headline font-bold text-base flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" /> Feed
              </h3>
              <Badge variant="secondary" className="bg-white/5 text-white/50 border-none px-2 h-6 font-mono text-[10px]">
                {messages.length}
              </Badge>
            </div>
            
            <ScrollArea className="flex-1 px-4 py-4">
              <div className="space-y-4 lg:space-y-6">
                {messages.map((m) => (
                  <div key={m.id} className="flex gap-3 animate-in slide-in-from-right-4 duration-300">
                    {m.user !== "System" && (
                      <Avatar className="h-7 w-7 lg:h-8 lg:w-8 shrink-0 border border-white/10 shadow-lg">
                        <AvatarImage src={m.avatar} />
                        <AvatarFallback className="bg-slate-700 text-[10px]">{m.user.charAt(0)}</AvatarFallback>
                      </Avatar>
                    )}
                    <div className="min-w-0 flex-1">
                      {m.user === "System" ? (
                         <div className="flex items-center gap-2 py-1">
                           <div className="flex-1 h-px bg-white/5" />
                           <p className="text-[7px] lg:text-[8px] text-white/20 font-bold uppercase tracking-[0.15em] whitespace-nowrap">{m.text}</p>
                           <div className="flex-1 h-px bg-white/5" />
                         </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] lg:text-[10px] font-bold text-primary">{m.user}</span>
                            <span className="text-[8px] lg:text-[9px] text-white/20 font-medium">{m.timestamp}</span>
                          </div>
                          <div className="bg-white/5 backdrop-blur-sm rounded-lg lg:rounded-2xl p-2 lg:p-3 text-[11px] lg:text-xs text-white/80 leading-relaxed rounded-tl-none border border-white/5">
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

            <div className="p-4 lg:p-6 border-t border-white/10 bg-black/60 backdrop-blur-xl">
              {isChatDisabled ? (
                <div className="p-3 bg-destructive/5 border border-destructive/10 rounded-xl text-center flex flex-col items-center justify-center gap-1.5">
                  <Lock className="h-4 w-4 text-destructive/40" />
                  <p className="text-[7px] lg:text-[8px] font-bold text-destructive uppercase tracking-[0.3em]">Locked</p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <Input 
                    placeholder="Message..." 
                    className="bg-white/5 border-white/5 h-10 lg:h-12 rounded-lg lg:rounded-xl focus-visible:ring-1 focus-visible:ring-primary text-white text-xs"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <button type="submit" className="h-10 w-10 lg:h-12 lg:w-12 shrink-0 rounded-lg lg:rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 hover:scale-105 transition-all">
                    <Send className="h-3.5 w-3.5 text-white" />
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>

        {/* Controls Overlay */}
        <footer className="h-16 lg:h-20 border-t border-white/10 bg-slate-900/95 backdrop-blur-3xl px-4 lg:px-8 flex items-center justify-between shrink-0 z-50">
          <div className="flex items-center gap-2 lg:gap-3">
            <Button 
              variant={isMicMuted ? "destructive" : "secondary"} 
              size="icon" 
              className="h-9 w-9 lg:h-11 lg:w-11 rounded-lg transition-all active:scale-90 shadow-md"
              onClick={() => setIsMicMuted(!isMicMuted)}
            >
              {isMicMuted ? <MicOff className="h-4 w-4 lg:h-5 lg:w-5" /> : <Mic className="h-4 w-4 lg:h-5 lg:w-5" />}
            </Button>
            <Button 
              variant={isCamOff ? "destructive" : "secondary"} 
              size="icon" 
              className="h-9 w-9 lg:h-11 lg:w-11 rounded-lg transition-all active:scale-90 shadow-md"
              onClick={() => setIsCamOff(!isCamOff)}
            >
              {isCamOff ? <VideoOff className="h-4 w-4 lg:h-5 lg:w-5" /> : <Video className="h-4 w-4 lg:h-5 lg:w-5" />}
            </Button>
          </div>

          <div className="hidden md:flex items-center gap-4 lg:gap-8 bg-black/40 px-5 lg:px-8 py-2 rounded-full border border-white/10">
             <div className="flex items-center gap-3 pr-4 lg:pr-6 border-r border-white/10">
                <div className="space-y-0.5">
                  <Label className="text-[7px] lg:text-[8px] font-bold text-white/30 uppercase tracking-[0.1em]">Mics</Label>
                  <p className="text-[9px] text-white/60 font-bold">{isOrganizerMuteAll ? "LOCK" : "ON"}</p>
                </div>
                <Switch 
                  checked={!isOrganizerMuteAll} 
                  onCheckedChange={(val) => setIsOrganizerMuteAll(!val)} 
                  className="data-[state=checked]:bg-primary scale-75"
                />
             </div>
             <div className="flex items-center gap-3 pr-4 lg:pr-6 border-r border-white/10">
                <div className="space-y-0.5">
                  <Label className="text-[7px] lg:text-[8px] font-bold text-white/30 uppercase tracking-[0.1em]">Cams</Label>
                  <p className="text-[9px] text-white/60 font-bold">{isOrganizerCamDisable ? "LOCK" : "ON"}</p>
                </div>
                <Switch 
                  checked={!isOrganizerCamDisable} 
                  onCheckedChange={(val) => setIsOrganizerCamDisable(!val)}
                  className="data-[state=checked]:bg-primary scale-75"
                />
             </div>
             <div className="flex items-center gap-3">
                <div className="space-y-0.5">
                  <Label className="text-[7px] lg:text-[8px] font-bold text-white/30 uppercase tracking-[0.1em]">Chat</Label>
                  <p className="text-[9px] text-white/60 font-bold">{isChatDisabled ? "LOCK" : "ON"}</p>
                </div>
                <Switch 
                  checked={!isChatDisabled} 
                  onCheckedChange={(val) => setIsChatDisabled(!val)}
                  className="data-[state=checked]:bg-primary scale-75"
                />
             </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-9 w-9 lg:h-11 lg:w-11 text-white/30 hover:text-white rounded-lg hover:bg-white/5">
              <Settings2 className="h-4 w-4 lg:h-5 lg:w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 lg:h-11 lg:w-11 text-white/30 hover:text-white rounded-lg hover:bg-white/5">
              <Shield className="h-4 w-4 lg:h-5 lg:w-5" />
            </Button>
          </div>
        </footer>

        <style jsx global>{`
          .custom-scrollbar-dark::-webkit-scrollbar { width: 4px; }
          .custom-scrollbar-dark::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
        `}</style>
      </div>
    )
  }

  return (
    <div className="space-y-6 lg:space-y-10 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-4xl font-headline font-bold text-foreground tracking-tight leading-none">Live Hub</h1>
          <p className="text-muted-foreground mt-2 text-sm lg:text-lg font-medium max-w-xl leading-relaxed">Join active workshops or start your own broadcast.</p>
        </div>
        <Button variant="outline" className="rounded-xl h-10 lg:h-12 px-5 gap-2 border-slate-200 shadow-sm bg-white font-bold hover:bg-slate-50 text-xs">
          <Clock className="h-3.5 w-3.5 text-primary" /> Session History
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center gap-3 px-1">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
              <span className="relative inline-flex rounded-full h-full w-full bg-destructive"></span>
            </span>
            <h2 className="text-xl lg:text-2xl font-headline font-bold text-foreground">Featured Sessions</h2>
          </div>
          
          <Card className="border-none shadow-xl rounded-[2.5rem] overflow-hidden group bg-white border border-slate-50 transition-all hover:shadow-primary/5">
            <div className="relative aspect-[21/9] sm:aspect-[16/7]">
              <Image 
                src="https://picsum.photos/seed/live/1200/675" 
                alt="Live Now" 
                fill 
                className="object-cover transition-transform duration-1000 group-hover:scale-105"
                data-ai-hint="live stream"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
              <div className="absolute top-4 left-4 lg:top-8 lg:left-8 flex gap-3">
                <Badge className="bg-destructive border-none text-white px-3 py-1 font-bold text-[10px] tracking-widest shadow-lg shadow-destructive/40">LIVE</Badge>
                <Badge className="bg-black/40 border-none text-white backdrop-blur-xl px-3 py-1 font-bold text-[10px] flex gap-2 shadow-lg">
                  <Users className="h-3.5 w-3.5 text-primary" /> 1.2k
                </Badge>
              </div>
              <div className="absolute bottom-6 left-6 right-6 lg:bottom-10 lg:left-10 lg:right-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1 lg:space-y-2 max-w-lg">
                    <Badge variant="secondary" className="bg-primary/20 text-white border-none font-bold uppercase tracking-[0.2em] text-[8px] lg:text-[10px] px-3 py-1 backdrop-blur-md">Professional Workshop</Badge>
                    <h3 className="text-xl lg:text-3xl font-headline font-bold text-white leading-tight">Fullstack Architecture for Social Good</h3>
                    <div className="flex items-center gap-2 lg:gap-3 text-white/80">
                      <Avatar className="h-7 w-7 lg:h-8 lg:w-8 border border-white/20">
                        <AvatarImage src="https://picsum.photos/seed/instr/40/40" />
                      </Avatar>
                      <span className="font-bold text-xs lg:text-sm tracking-tight">Dr. Sarah Jenkins</span>
                    </div>
                  </div>
                  <Button onClick={() => setIsLive(true)} className="rounded-xl lg:rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold h-10 lg:h-14 px-6 lg:px-10 gap-2 shadow-xl text-xs lg:text-base hover:scale-105 transition-all">
                    <Play className="h-4 w-4 lg:h-5 lg:w-5 fill-current" /> Join Now
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="flex items-center gap-2 px-1">
             <Clock className="h-4 w-4 text-primary" />
             <h2 className="text-xl lg:text-2xl font-headline font-bold text-foreground">Schedule</h2>
          </div>
          <div className="space-y-3 lg:space-y-4">
            {[
              { title: "AI Ethics Panel", time: "Tomorrow, 2:00 PM", type: "Webinar", color: "text-orange-500" },
              { title: "React 19 Deep Dive", time: "Wed, 10:00 AM", type: "Workshop", color: "text-blue-500" },
            ].map((event, i) => (
              <Card key={i} className="border-none shadow-sm rounded-2xl bg-white p-5 lg:p-6 hover:bg-slate-50 transition-all cursor-pointer group border border-slate-50">
                <div className="flex justify-between items-start gap-4">
                   <div className="space-y-1.5">
                     <Badge variant="outline" className={cn("text-[9px] uppercase font-bold tracking-widest border-slate-200", event.color)}>{event.type}</Badge>
                     <h5 className="text-base lg:text-lg font-bold leading-tight group-hover:text-primary transition-colors">{event.title}</h5>
                     <p className="text-[10px] lg:text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                       <Clock className="h-3.5 w-3.5 text-primary" /> {event.time}
                     </p>
                   </div>
                   <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-slate-100 group-hover:bg-primary group-hover:text-white transition-all">
                    <Plus className="h-4 w-4" />
                   </Button>
                </div>
              </Card>
            ))}
          </div>

          <Card className="border-none shadow-2xl rounded-[2.5rem] bg-slate-900 text-white overflow-hidden relative group">
             <div className="p-6 lg:p-8 space-y-4 lg:space-y-6 relative z-10">
                <div className="h-10 w-10 lg:h-12 lg:w-12 rounded-xl bg-primary flex items-center justify-center shadow-xl shadow-primary/20 group-hover:rotate-12 transition-transform duration-500">
                  <Video className="h-5 w-5 lg:h-6 lg:w-6" />
                </div>
                <div className="space-y-1 lg:space-y-2">
                  <h4 className="text-lg lg:text-2xl font-headline font-bold tracking-tight">Start Broadcast</h4>
                  <p className="text-[11px] lg:text-sm text-white/60 leading-relaxed font-medium">Initialize a secure segment room.</p>
                </div>
                <Button onClick={() => setShowGoLiveModal(true)} variant="secondary" className="w-full h-10 lg:h-14 rounded-xl lg:rounded-2xl font-bold gap-2 text-xs lg:text-base hover:bg-white transition-all">
                  Configure Room <ChevronRight className="h-4 w-4" />
                </Button>
             </div>
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-[80px] -mr-16 -mt-16 pointer-events-none" />
          </Card>
        </div>
      </div>

      {/* Floating Go Live Button */}
      <div className="fixed bottom-6 right-6 lg:bottom-10 lg:right-10 z-[100] animate-in slide-in-from-bottom-12 duration-700">
        <Button 
          onClick={() => setShowGoLiveModal(true)}
          className="h-14 w-14 lg:h-20 lg:w-20 rounded-2xl lg:rounded-[2.5rem] shadow-2xl p-0 transition-all hover:scale-105 active:scale-95 bg-primary hover:bg-primary/90 border-4 lg:border-[6px] border-white group"
        >
          <Radio className="h-6 w-6 lg:h-8 lg:w-8 text-white group-hover:scale-110 transition-transform" />
        </Button>
      </div>

      {/* Go Live Modal */}
      <Dialog open={showGoLiveModal} onOpenChange={setShowGoLiveModal}>
        <DialogContent className="max-w-xl rounded-[2rem] p-0 overflow-hidden border-none shadow-2xl bg-white w-[95vw] sm:w-full">
          <DialogHeader className="p-6 lg:p-8 bg-slate-50 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-3 lg:gap-4 mb-1 lg:mb-2">
              <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
                <Radio className="h-4 w-4 lg:h-5 lg:w-5" />
              </div>
              <DialogTitle className="text-xl lg:text-2xl font-headline font-bold tracking-tight">Configure Stream</DialogTitle>
            </div>
            <DialogDescription className="text-muted-foreground text-xs lg:text-sm font-medium">Define your session's targeted audience and controls.</DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] lg:max-h-[70vh]">
            <div className="p-6 lg:p-8 space-y-6 lg:space-y-8">
              <div className="space-y-2 lg:space-y-3">
                <Label className="font-bold text-sm lg:text-base tracking-tight px-0.5">Session Title</Label>
                <Input 
                  placeholder="e.g. Next.js 15 Masterclass" 
                  className="h-10 lg:h-12 rounded-xl bg-slate-50 border-none px-4 lg:px-6 text-sm lg:text-base font-medium focus-visible:ring-primary shadow-inner"
                  value={sessionSettings.title}
                  onChange={(e) => setSessionSettings({...sessionSettings, title: e.target.value})}
                />
              </div>

              <div className="space-y-4 lg:space-y-5">
                <Label className="font-bold text-sm lg:text-base tracking-tight px-0.5">Visibility Settings</Label>
                <RadioGroup 
                  value={sessionSettings.privacy} 
                  onValueChange={(val: "public" | "private") => setSessionSettings({...sessionSettings, privacy: val})}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4"
                >
                  <div className={cn(
                    "flex items-center space-x-3 p-3 lg:p-4 rounded-xl lg:rounded-2xl border-2 transition-all cursor-pointer",
                    sessionSettings.privacy === "public" ? "border-primary bg-primary/5" : "border-slate-100 bg-slate-50"
                  )}>
                    <RadioGroupItem value="public" id="p-public" className="sr-only" />
                    <Label htmlFor="p-public" className="flex-1 cursor-pointer flex items-center gap-3">
                      <div className={cn("h-8 w-8 lg:h-10 lg:w-10 rounded-lg flex items-center justify-center transition-all", sessionSettings.privacy === "public" ? "bg-primary text-white" : "bg-white text-slate-400")}>
                        <Globe className="h-4 w-4 lg:h-5 lg:w-5" />
                      </div>
                      <div>
                        <p className="font-bold text-xs lg:text-sm tracking-tight">Public Hub</p>
                        <p className="text-[8px] lg:text-[9px] text-muted-foreground font-bold uppercase tracking-widest">Global</p>
                      </div>
                    </Label>
                  </div>
                  <div className={cn(
                    "flex items-center space-x-3 p-3 lg:p-4 rounded-xl lg:rounded-2xl border-2 transition-all cursor-pointer",
                    sessionSettings.privacy === "private" ? "border-primary bg-primary/5" : "border-slate-100 bg-slate-50"
                  )}>
                    <RadioGroupItem value="private" id="p-private" className="sr-only" />
                    <Label htmlFor="p-private" className="flex-1 cursor-pointer flex items-center gap-3">
                      <div className={cn("h-8 w-8 lg:h-10 lg:w-10 rounded-lg flex items-center justify-center transition-all", sessionSettings.privacy === "private" ? "bg-primary text-white" : "bg-white text-slate-400")}>
                        <Lock className="h-4 w-4 lg:h-5 lg:w-5" />
                      </div>
                      <div>
                        <p className="font-bold text-xs lg:text-sm tracking-tight">Targeted</p>
                        <p className="text-[8px] lg:text-[9px] text-muted-foreground font-bold uppercase tracking-widest">Segments</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>

                {/* CONDITIONAL FIELD: Target specific audience groups */}
                {sessionSettings.privacy === "private" && (
                  <div className="animate-in slide-in-from-top-2 duration-300 space-y-4 pt-2">
                    <div className="space-y-1.5">
                      <Label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground px-0.5">Select Restricted Segment</Label>
                      <Select onValueChange={(val) => setSessionSettings({...sessionSettings, audienceGroup: val})}>
                        <SelectTrigger className="h-10 lg:h-12 rounded-xl bg-white shadow-sm border-slate-100 px-4 text-xs lg:text-sm font-medium">
                          <SelectValue placeholder="Choose group..." />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl p-1 shadow-2xl">
                          {INITIAL_AUDIENCES.map(aud => (
                            <SelectItem key={aud.id} value={aud.id} className="rounded-lg h-9 lg:h-10 text-xs lg:text-sm">{aud.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4 lg:space-y-5 pt-4 border-t border-slate-100">
                <Label className="font-bold text-sm lg:text-base tracking-tight px-0.5">Initial Permissions</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4">
                  <div className="flex items-center justify-between p-3 lg:p-4 rounded-xl lg:rounded-2xl border border-slate-100 bg-slate-50/50">
                    <div className="space-y-0.5">
                      <Label className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Live Feed</Label>
                      <p className="text-[9px] text-muted-foreground">Allow chat</p>
                    </div>
                    <Switch 
                      checked={sessionSettings.enableChat} 
                      onCheckedChange={(val) => setSessionSettings({...sessionSettings, enableChat: val})} 
                      className="data-[state=checked]:bg-primary scale-90"
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 lg:p-4 rounded-xl lg:rounded-2xl border border-slate-100 bg-slate-50/50">
                    <div className="space-y-0.5">
                      <Label className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Open Audio</Label>
                      <p className="text-[9px] text-muted-foreground">Mic allowed</p>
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
          </ScrollArea>

          <DialogFooter className="p-6 lg:p-8 bg-slate-50 border-t border-slate-100 gap-3 shrink-0">
            <Button variant="ghost" onClick={() => setShowGoLiveModal(false)} className="rounded-xl lg:rounded-2xl font-bold h-10 lg:h-12 px-6 text-xs lg:text-sm">Cancel</Button>
            <Button onClick={handleStartSession} className="rounded-xl lg:rounded-2xl px-6 lg:px-10 h-10 lg:h-12 font-bold gap-2 lg:gap-3 shadow-xl flex-1 text-xs lg:text-base">
              <Radio className="h-4 w-4 lg:h-5 lg:w-5" /> Start Broadcast
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
