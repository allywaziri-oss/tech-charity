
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
        <header className="h-20 border-b border-white/10 px-8 flex items-center justify-between bg-slate-900/80 backdrop-blur-xl shrink-0 z-50">
          <div className="flex items-center gap-5">
            <div className="h-10 w-10 rounded-xl bg-destructive flex items-center justify-center animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.4)]">
              <Radio className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-headline font-bold text-xl leading-tight text-white">{sessionSettings.title}</h2>
              <div className="flex items-center gap-3 mt-1">
                <p className="text-[10px] text-white/50 uppercase tracking-[0.2em] font-bold">Host: John Smith</p>
                <div className="h-1 w-1 rounded-full bg-white/20" />
                <p className="text-[10px] text-primary uppercase tracking-[0.2em] font-bold">{participants.length} Viewing</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <Badge variant="outline" className="border-white/10 bg-white/5 text-white/70 h-8 px-4 font-bold tracking-wider">
               {sessionSettings.privacy === 'public' ? <Globe className="h-3.5 w-3.5 mr-2" /> : <Lock className="h-3.5 w-3.5 mr-2" />}
               {sessionSettings.privacy.toUpperCase()}
             </Badge>
             <Button variant="destructive" size="sm" onClick={endSession} className="rounded-2xl font-bold gap-2 h-10 px-6 shadow-lg shadow-destructive/20 hover:scale-105 transition-all">
               <LogOut className="h-4 w-4" /> End Stream
             </Button>
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden relative">
          {/* Video Grid */}
          <main className="flex-1 p-6 lg:p-10 overflow-y-auto custom-scrollbar-dark bg-slate-950">
            <div className={cn(
              "grid gap-6 h-full content-start",
              participants.length === 1 ? "grid-cols-1 max-w-4xl mx-auto" : 
              participants.length === 2 ? "grid-cols-1 md:grid-cols-2" :
              participants.length <= 4 ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-3"
            )}>
              {participants.map((p) => (
                <div key={p.id} className="relative aspect-video rounded-[32px] bg-slate-900/50 overflow-hidden border border-white/5 group shadow-2xl transition-all hover:border-primary/40 ring-1 ring-white/5">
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
                      <Avatar className="h-24 w-24 border-4 border-white/10 ring-8 ring-slate-900/50">
                        <AvatarImage src={p.avatar} />
                        <AvatarFallback className="bg-slate-700 text-2xl font-bold">{p.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="mt-6 flex items-center gap-3 text-white/30">
                        <VideoOff className="h-6 w-6" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Feed Encrypted</span>
                      </div>
                    </div>
                  )}
                  <div className="absolute bottom-6 left-6 flex items-center gap-3">
                    <div className="bg-black/40 backdrop-blur-xl border border-white/10 text-[11px] font-bold py-2 px-4 rounded-2xl flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {p.name}
                    </div>
                    {(p.id === 'host' ? isMicMuted : !p.isMicOn || isOrganizerMuteAll) ? (
                      <div className="h-10 w-10 rounded-2xl bg-destructive/90 backdrop-blur-md flex items-center justify-center text-white shadow-xl border border-white/10">
                        <MicOff className="h-4 w-4" />
                      </div>
                    ) : (
                      <div className="h-10 w-10 rounded-2xl bg-primary/90 backdrop-blur-md flex items-center justify-center text-white shadow-xl border border-white/10">
                        <Mic className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              <button 
                onClick={addMockParticipant}
                className="aspect-video rounded-[32px] border-2 border-dashed border-white/10 flex flex-col items-center justify-center hover:bg-white/5 transition-all group hover:border-primary/40 hover:scale-[1.02] duration-300"
              >
                <div className="h-16 w-16 rounded-3xl bg-white/5 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-all group-hover:rotate-12">
                  <UserPlus className="h-8 w-8 text-white/20 group-hover:text-primary transition-colors" />
                </div>
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.3em] group-hover:text-white transition-colors">Simulate Peer</p>
              </button>
            </div>
          </main>

          {/* Chat Sidebar */}
          <aside className="w-full lg:w-[420px] flex flex-col border-l border-white/10 bg-slate-900 shrink-0 shadow-2xl z-40">
            <div className="p-8 border-b border-white/10 flex items-center justify-between bg-slate-950/40 backdrop-blur-md">
              <h3 className="font-headline font-bold text-lg flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-primary" /> Broadcast Feed
              </h3>
              <Badge variant="secondary" className="bg-white/5 text-white/50 border-none px-3 h-7 font-mono font-bold">
                {messages.length}
              </Badge>
            </div>
            
            <ScrollArea className="flex-1 px-6 py-8">
              <div className="space-y-8">
                {messages.map((m) => (
                  <div key={m.id} className="flex gap-5 animate-in slide-in-from-right-4 duration-300">
                    {m.user !== "System" && (
                      <Avatar className="h-10 w-10 shrink-0 border border-white/10 shadow-lg">
                        <AvatarImage src={m.avatar} />
                        <AvatarFallback className="bg-slate-700">{m.user.charAt(0)}</AvatarFallback>
                      </Avatar>
                    )}
                    <div className="min-w-0 flex-1">
                      {m.user === "System" ? (
                         <div className="flex items-center gap-4 py-4">
                           <div className="flex-1 h-px bg-white/5" />
                           <p className="text-[9px] text-white/20 font-bold uppercase tracking-[0.3em] whitespace-nowrap">{m.text}</p>
                           <div className="flex-1 h-px bg-white/5" />
                         </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-primary">{m.user}</span>
                            <span className="text-[10px] text-white/20 font-medium">{m.timestamp}</span>
                          </div>
                          <div className="bg-white/5 backdrop-blur-sm rounded-[24px] p-4 text-sm text-white/80 leading-relaxed rounded-tl-none border border-white/5">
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

            <div className="p-8 border-t border-white/10 bg-black/60 backdrop-blur-xl">
              {isChatDisabled ? (
                <div className="p-6 bg-destructive/5 border border-destructive/10 rounded-[24px] text-center flex flex-col items-center justify-center gap-3">
                  <Lock className="h-6 w-6 text-destructive/40" />
                  <p className="text-[10px] font-bold text-destructive uppercase tracking-[0.4em]">Discussion Restricted</p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="flex gap-4">
                  <Input 
                    placeholder="Type your perspective..." 
                    className="bg-white/5 border-white/5 h-14 rounded-[20px] focus-visible:ring-1 focus-visible:ring-primary text-white pl-6 shadow-inner"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <Button type="submit" size="icon" className="h-14 w-14 shrink-0 rounded-[20px] shadow-2xl shadow-primary/40 hover:scale-105 transition-all">
                    <Send className="h-5 w-5" />
                  </Button>
                </form>
              )}
            </div>
          </aside>
        </div>

        {/* Controls Overlay */}
        <footer className="h-28 border-t border-white/10 bg-slate-900/95 backdrop-blur-3xl px-12 flex items-center justify-between shrink-0 z-50 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-4">
            <Button 
              variant={isMicMuted ? "destructive" : "secondary"} 
              size="icon" 
              className="h-14 w-14 rounded-2xl transition-all active:scale-90 shadow-lg"
              onClick={() => setIsMicMuted(!isMicMuted)}
            >
              {isMicMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </Button>
            <Button 
              variant={isCamOff ? "destructive" : "secondary"} 
              size="icon" 
              className="h-14 w-14 rounded-2xl transition-all active:scale-90 shadow-lg"
              onClick={() => setIsCamOff(!isCamOff)}
            >
              {isCamOff ? <VideoOff className="h-6 w-6" /> : <Video className="h-6 w-6" />}
            </Button>
          </div>

          <div className="hidden lg:flex items-center gap-10 bg-black/40 px-10 py-4 rounded-[40px] border border-white/10 shadow-inner ring-1 ring-white/5">
             <div className="flex items-center gap-4 pr-10 border-r border-white/10">
                <div className="space-y-1">
                  <Label className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Global Mic</Label>
                  <p className="text-[11px] text-white/60 font-bold">{isOrganizerMuteAll ? "LOCKED" : "ENABLED"}</p>
                </div>
                <Switch 
                  checked={!isOrganizerMuteAll} 
                  onCheckedChange={(val) => setIsOrganizerMuteAll(!val)} 
                  className="data-[state=checked]:bg-primary"
                />
             </div>
             <div className="flex items-center gap-4 pr-10 border-r border-white/10">
                <div className="space-y-1">
                  <Label className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Video Wall</Label>
                  <p className="text-[11px] text-white/60 font-bold">{isOrganizerCamDisable ? "CLOSED" : "OPEN"}</p>
                </div>
                <Switch 
                  checked={!isOrganizerCamDisable} 
                  onCheckedChange={(val) => setIsOrganizerCamDisable(!val)}
                  className="data-[state=checked]:bg-primary"
                />
             </div>
             <div className="flex items-center gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Live Chat</Label>
                  <p className="text-[11px] text-white/60 font-bold">{isChatDisabled ? "OFF" : "ON"}</p>
                </div>
                <Switch 
                  checked={!isChatDisabled} 
                  onCheckedChange={(val) => setIsChatDisabled(!val)}
                  className="data-[state=checked]:bg-primary"
                />
             </div>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="h-14 w-14 text-white/30 hover:text-white rounded-2xl hover:bg-white/5 transition-colors">
              <Settings2 className="h-7 w-7" />
            </Button>
            <Button variant="ghost" size="icon" className="h-14 w-14 text-white/30 hover:text-white rounded-2xl hover:bg-white/5 transition-colors">
              <Shield className="h-7 w-7" />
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
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h1 className="text-5xl font-headline font-bold text-foreground leading-none tracking-tight">Live Hub</h1>
          <p className="text-muted-foreground mt-4 text-xl font-medium max-w-2xl leading-relaxed">Real-time collaborative environments designed for high-impact social learning.</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="rounded-2xl h-14 px-8 gap-3 border-slate-200 shadow-sm bg-white font-bold hover:bg-slate-50">
            <Clock className="h-5 w-5 text-primary" /> Session History
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-10">
          <div className="flex items-center gap-4">
            <span className="relative flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-destructive"></span>
            </span>
            <h2 className="text-3xl font-headline font-bold text-foreground">Featured Broadcasts</h2>
          </div>
          
          <Card className="border-none shadow-2xl rounded-[48px] overflow-hidden group bg-white border border-slate-50 transition-all hover:shadow-primary/5">
            <div className="relative aspect-[16/9]">
              <Image src="https://picsum.photos/seed/live/1200/675" alt="Live Now" fill className="object-cover transition-transform duration-1000 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="absolute top-10 left-10 flex gap-4">
                <Badge className="bg-destructive border-none text-white px-5 py-2 font-bold text-xs tracking-[0.2em] shadow-lg shadow-destructive/40">LIVE</Badge>
                <Badge className="bg-black/40 border-none text-white backdrop-blur-xl px-5 py-2 font-bold text-xs flex gap-3 shadow-lg">
                  <Users className="h-4 w-4 text-primary" /> 1.2k ENGAGED
                </Badge>
              </div>
              <div className="absolute bottom-12 left-12 right-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
                  <div className="space-y-4 max-w-xl">
                    <Badge variant="secondary" className="bg-primary/20 text-white border-none font-bold uppercase tracking-[0.3em] text-[10px] px-4 py-1.5 backdrop-blur-md">Professional Workshop</Badge>
                    <h3 className="text-4xl lg:text-5xl font-headline font-bold text-white leading-[1.1]">Fullstack Architecture for Global Impact</h3>
                    <div className="flex items-center gap-4 text-white/80">
                      <Avatar className="h-10 w-10 border-2 border-white/20 ring-4 ring-black/20">
                        <AvatarImage src="https://picsum.photos/seed/instr/40/40" />
                      </Avatar>
                      <span className="font-bold text-lg tracking-tight">Dr. Sarah Jenkins & Core Team</span>
                    </div>
                  </div>
                  <Button onClick={() => setIsLive(true)} className="rounded-[28px] bg-primary hover:bg-primary/90 text-white font-bold h-16 px-12 gap-4 shadow-[0_20px_50px_rgba(135,191,25,0.4)] text-xl hover:scale-105 transition-all">
                    <Play className="h-6 w-6 fill-current" /> Join Room
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <Card className="border-none shadow-sm rounded-[40px] bg-white p-10 flex flex-col justify-between group cursor-pointer hover:shadow-xl transition-all border border-slate-50">
                <div className="space-y-6">
                  <div className="h-16 w-16 rounded-[24px] bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 group-hover:rotate-12">
                    <Trophy className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-2xl tracking-tight">Impact Hackathon</h4>
                    <p className="text-base text-muted-foreground mt-2 leading-relaxed">Collaborative coding for the "Sustainable Future" initiative.</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-10 pt-8 border-t border-slate-50">
                  <span className="text-xs font-bold text-primary uppercase tracking-[0.2em]">Explore Leaderboard</span>
                  <ChevronRight className="h-5 w-5 text-primary group-hover:translate-x-1 transition-transform" />
                </div>
             </Card>
             <Card className="border-none shadow-sm rounded-[40px] bg-white p-10 flex flex-col justify-between group cursor-pointer hover:shadow-xl transition-all border border-slate-50">
                <div className="space-y-6">
                  <div className="h-16 w-16 rounded-[24px] bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all duration-500 group-hover:rotate-12">
                    <Users className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-2xl tracking-tight">Mentor Breakouts</h4>
                    <p className="text-base text-muted-foreground mt-2 leading-relaxed">Personalized technical guidance starting in 2 hours.</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-10 pt-8 border-t border-slate-50">
                  <span className="text-xs font-bold text-blue-500 uppercase tracking-[0.2em]">Reserve Private Slot</span>
                  <ChevronRight className="h-5 w-5 text-blue-500 group-hover:translate-x-1 transition-transform" />
                </div>
             </Card>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-12">
          <div className="flex items-center gap-4">
             <Clock className="h-6 w-6 text-primary" />
             <h2 className="text-3xl font-headline font-bold text-foreground">Next Up</h2>
          </div>
          <div className="space-y-6">
            {[
              { title: "AI Ethics Panel", time: "Tomorrow, 2:00 PM", type: "Webinar", color: "text-orange-500" },
              { title: "React 19 Deep Dive", time: "Wed, 10:00 AM", type: "Workshop", color: "text-blue-500" },
              { title: "Grant Writing 101", time: "Friday, 4:00 PM", type: "Lecture", color: "text-purple-500" }
            ].map((event, i) => (
              <Card key={i} className="border-none shadow-sm rounded-[32px] bg-white p-8 hover:bg-slate-50 transition-all cursor-pointer group border border-slate-50">
                <div className="flex justify-between items-start gap-6">
                   <div className="space-y-3">
                     <Badge variant="outline" className={cn("text-[9px] uppercase font-bold tracking-[0.3em] border-slate-200", event.color)}>{event.type}</Badge>
                     <h5 className="text-xl font-bold leading-tight group-hover:text-primary transition-colors tracking-tight">{event.title}</h5>
                     <p className="text-sm text-muted-foreground flex items-center gap-2.5 font-medium">
                       <Clock className="h-4 w-4 text-primary" /> {event.time}
                     </p>
                   </div>
                   <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-slate-100 group-hover:bg-primary group-hover:text-white transition-all">
                    <Plus className="h-5 w-5" />
                   </Button>
                </div>
              </Card>
            ))}
          </div>

          <Card className="border-none shadow-2xl rounded-[48px] bg-slate-900 text-white overflow-hidden relative group">
             <div className="p-12 space-y-8 relative z-10">
                <div className="h-16 w-16 rounded-[24px] bg-primary flex items-center justify-center shadow-xl shadow-primary/20 group-hover:rotate-12 transition-transform duration-500">
                  <Video className="h-8 w-8" />
                </div>
                <div className="space-y-4">
                  <h4 className="text-3xl font-headline font-bold tracking-tight">Lead a Session</h4>
                  <p className="text-lg text-white/60 leading-relaxed font-medium">Initialize a secure, targeted broadcast for your department or interest group.</p>
                </div>
                <Button onClick={() => setShowGoLiveModal(true)} variant="secondary" className="w-full h-16 rounded-[24px] font-bold gap-3 text-lg hover:bg-white transition-all shadow-2xl">
                  Configure Room <ChevronRight className="h-5 w-5" />
                </Button>
             </div>
             <div className="absolute top-0 right-0 w-40 h-40 bg-primary/20 rounded-full blur-[100px] -mr-20 -mt-20 pointer-events-none" />
             <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[80px] -ml-16 -mb-16 pointer-events-none" />
          </Card>
        </div>
      </div>

      {/* Floating Go Live Button */}
      <div className="fixed bottom-12 right-12 z-[100] animate-in slide-in-from-bottom-12 duration-1000">
        <Button 
          onClick={() => setShowGoLiveModal(true)}
          className="h-24 w-24 rounded-[36px] shadow-[0_30px_60px_rgba(135,191,25,0.5)] p-0 transition-all hover:scale-110 active:scale-95 bg-primary hover:bg-primary/90 border-8 border-white group relative overflow-hidden"
        >
          <Radio className="h-10 w-10 text-white group-hover:scale-110 transition-transform" />
          <span className="absolute -top-1 -right-1 flex h-6 w-6">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-6 w-6 bg-white border-4 border-primary"></span>
          </span>
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
        </Button>
      </div>

      {/* Go Live Modal */}
      <Dialog open={showGoLiveModal} onOpenChange={setShowGoLiveModal}>
        <DialogContent className="max-w-2xl rounded-[56px] p-0 overflow-hidden border-none shadow-[0_50px_100px_rgba(0,0,0,0.3)] bg-white">
          <DialogHeader className="p-12 bg-slate-50 border-b border-slate-100">
            <div className="flex items-center gap-6 mb-4">
              <div className="h-14 w-14 rounded-3xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20">
                <Radio className="h-7 w-7" />
              </div>
              <DialogTitle className="text-4xl font-headline font-bold tracking-tight">Initialize Broadcast</DialogTitle>
            </div>
            <DialogDescription className="text-muted-foreground text-lg font-medium leading-relaxed">Fine-tune your workspace dynamics and define target recipient segments.</DialogDescription>
          </DialogHeader>

          <div className="p-12 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar">
            <div className="space-y-4">
              <Label className="font-bold text-lg tracking-tight px-1">Session Identity</Label>
              <Input 
                placeholder="e.g. Next.js 15 Masterclass Live" 
                className="h-16 rounded-[24px] bg-slate-50 border-none px-8 text-xl font-medium focus-visible:ring-primary shadow-inner"
                value={sessionSettings.title}
                onChange={(e) => setSessionSettings({...sessionSettings, title: e.target.value})}
              />
            </div>

            <div className="space-y-6">
              <Label className="font-bold text-lg tracking-tight px-1">Privacy & Governance</Label>
              <RadioGroup 
                value={sessionSettings.privacy} 
                onValueChange={(val: "public" | "private") => setSessionSettings({...sessionSettings, privacy: val})}
                className="grid grid-cols-2 gap-6"
              >
                <div className={cn(
                  "flex items-center space-x-3 p-6 rounded-[32px] border-2 transition-all cursor-pointer shadow-sm",
                  sessionSettings.privacy === "public" ? "border-primary bg-primary/5 ring-4 ring-primary/5" : "border-slate-100 bg-slate-50 hover:bg-slate-100"
                )}>
                  <RadioGroupItem value="public" id="p-public" className="sr-only" />
                  <Label htmlFor="p-public" className="flex-1 cursor-pointer flex items-center gap-4">
                    <div className={cn("h-14 w-14 rounded-[20px] flex items-center justify-center shadow-lg transition-all", sessionSettings.privacy === "public" ? "bg-primary text-white scale-110" : "bg-white text-slate-400")}>
                      <Globe className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-base tracking-tight">Public Access</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-[0.2em]">Global Discovery</p>
                    </div>
                  </Label>
                </div>
                <div className={cn(
                  "flex items-center space-x-3 p-6 rounded-[32px] border-2 transition-all cursor-pointer shadow-sm",
                  sessionSettings.privacy === "private" ? "border-primary bg-primary/5 ring-4 ring-primary/5" : "border-slate-100 bg-slate-50 hover:bg-slate-100"
                )}>
                  <RadioGroupItem value="private" id="p-private" className="sr-only" />
                  <Label htmlFor="p-private" className="flex-1 cursor-pointer flex items-center gap-4">
                    <div className={cn("h-14 w-14 rounded-[20px] flex items-center justify-center shadow-lg transition-all", sessionSettings.privacy === "private" ? "bg-primary text-white scale-110" : "bg-white text-slate-400")}>
                      <Lock className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-base tracking-tight">Segmented Access</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-[0.2em]">Group Restricted</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>

              {sessionSettings.privacy === "private" && (
                <div className="animate-in slide-in-from-top-4 duration-500 space-y-6 pt-6 border-t border-slate-100">
                   <div className="space-y-3">
                    <Label className="text-[11px] font-bold uppercase tracking-[0.3em] text-muted-foreground px-1">Authorized Audience Group</Label>
                    <Select onValueChange={(val) => setSessionSettings({...sessionSettings, audienceGroup: val})}>
                      <SelectTrigger className="h-16 rounded-[24px] bg-white shadow-xl border-slate-100 px-8 text-lg font-medium">
                        <SelectValue placeholder="Select target segment..." />
                      </SelectTrigger>
                      <SelectContent className="rounded-[32px] p-2 shadow-2xl border-none">
                        {INITIAL_AUDIENCES.map(aud => (
                          <SelectItem key={aud.id} value={aud.id} className="rounded-xl h-12 font-medium">{aud.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-[32px] border border-dashed border-slate-200 flex items-center justify-between shadow-inner">
                    <div className="space-y-1">
                      <p className="text-base font-bold tracking-tight">Define Custom Segment</p>
                      <p className="text-xs text-muted-foreground font-medium">Create a temporary audience for this broadcast.</p>
                    </div>
                    <Button variant="outline" size="sm" className="rounded-2xl border-primary text-primary hover:bg-primary/5 font-bold h-11 px-6 shadow-sm">
                      <Plus className="h-4 w-4 mr-2" /> New Group
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6 pt-6 border-t border-slate-100">
              <Label className="font-bold text-lg tracking-tight px-1">Engagement Framework</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center justify-between p-6 rounded-[32px] border-2 border-slate-50 bg-slate-50/50 shadow-sm">
                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2"><MessageSquare className="h-3 w-3" /> Live Chat</Label>
                    <p className="text-[11px] text-muted-foreground font-medium">Real-time peer discussion.</p>
                  </div>
                  <Switch 
                    checked={sessionSettings.enableChat} 
                    onCheckedChange={(val) => setSessionSettings({...sessionSettings, enableChat: val})} 
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
                <div className="flex items-center justify-between p-6 rounded-[32px] border-2 border-slate-50 bg-slate-50/50 shadow-sm">
                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2"><Mic className="h-3 w-3" /> Audio Input</Label>
                    <p className="text-[11px] text-muted-foreground font-medium">Allow participant voice.</p>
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

          <DialogFooter className="p-12 bg-slate-50 border-t border-slate-100 gap-6">
            <Button variant="ghost" onClick={() => setShowGoLiveModal(false)} className="rounded-[24px] font-bold h-16 px-10 text-lg hover:bg-slate-200">Discard</Button>
            <Button onClick={handleStartSession} className="rounded-[24px] px-12 h-16 font-bold gap-4 shadow-2xl shadow-primary/30 flex-1 md:flex-none text-xl hover:scale-[1.02] transition-transform">
              <Radio className="h-6 w-6" /> Deploy Stream
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
