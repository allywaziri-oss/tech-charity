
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
        <header className="h-16 border-b border-white/10 px-6 flex items-center justify-between bg-slate-900/50 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-4">
            <div className="h-8 w-8 rounded-lg bg-destructive flex items-center justify-center animate-pulse">
              <Radio className="h-4 w-4 text-white" />
            </div>
            <div>
              <h2 className="font-headline font-bold text-lg leading-tight">{sessionSettings.title}</h2>
              <p className="text-[10px] text-white/50 uppercase tracking-widest font-bold">Host: John Smith • {participants.length} Active</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <Badge variant="outline" className="border-white/20 text-white/70">
               {sessionSettings.privacy === 'public' ? <Globe className="h-3 w-3 mr-1" /> : <Lock className="h-3 w-3 mr-1" />}
               {sessionSettings.privacy.toUpperCase()}
             </Badge>
             <Button variant="destructive" size="sm" onClick={endSession} className="rounded-xl font-bold gap-2 h-9 px-4">
               <LogOut className="h-4 w-4" /> End Session
             </Button>
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
          {/* Video Grid */}
          <main className="flex-1 p-4 lg:p-6 overflow-y-auto custom-scrollbar-dark bg-black/20">
            <div className={cn(
              "grid gap-4 h-full content-start",
              participants.length === 1 ? "grid-cols-1" : 
              participants.length === 2 ? "grid-cols-1 md:grid-cols-2" :
              participants.length <= 4 ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-3"
            )}>
              {participants.map((p) => (
                <div key={p.id} className="relative aspect-video rounded-3xl bg-slate-900 overflow-hidden border border-white/5 group shadow-2xl transition-all hover:border-primary/50">
                  {(p.id === 'host' ? !isCamOff : p.isCamOn && !isOrganizerCamDisable) ? (
                    <div className="w-full h-full relative">
                       <Image 
                        src={`https://picsum.photos/seed/vid-${p.id}/800/450`} 
                        alt={p.name} 
                        fill 
                        className="object-cover opacity-80"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/30">
                      <Avatar className="h-20 w-20 border-4 border-white/10 ring-4 ring-slate-900">
                        <AvatarImage src={p.avatar} />
                        <AvatarFallback>{p.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="mt-4 flex items-center gap-2 text-white/40">
                        <VideoOff className="h-5 w-5" />
                        <span className="text-xs font-bold uppercase tracking-widest">Camera Disabled</span>
                      </div>
                    </div>
                  )}
                  <div className="absolute bottom-4 left-4 flex items-center gap-2">
                    <Badge className="bg-black/60 backdrop-blur-md border-none text-[10px] font-bold py-1 px-3">
                      {p.name}
                    </Badge>
                    {(p.id === 'host' ? isMicMuted : !p.isMicOn || isOrganizerMuteAll) ? (
                      <div className="h-6 w-6 rounded-full bg-destructive/90 flex items-center justify-center text-white shadow-lg">
                        <MicOff className="h-3 w-3" />
                      </div>
                    ) : (
                      <div className="h-6 w-6 rounded-full bg-primary/90 flex items-center justify-center text-white shadow-lg">
                        <Mic className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              <button 
                onClick={addMockParticipant}
                className="aspect-video rounded-3xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center hover:bg-white/5 transition-all group hover:border-primary/40"
              >
                <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center mb-3 group-hover:bg-primary/10 transition-colors">
                  <UserPlus className="h-6 w-6 text-white/30 group-hover:text-primary transition-colors" />
                </div>
                <p className="text-xs font-bold text-white/20 group-hover:text-white mt-1">Simulate Join</p>
              </button>
            </div>
          </main>

          {/* Chat Sidebar */}
          <aside className="w-full lg:w-[380px] flex flex-col border-l border-white/10 bg-slate-900 shrink-0">
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-slate-950/20">
              <h3 className="font-headline font-bold flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" /> Live Discussion
              </h3>
              <Badge variant="secondary" className="bg-white/5 text-white/50 border-none px-2 h-5">
                {messages.length}
              </Badge>
            </div>
            
            <ScrollArea className="flex-1 px-4 py-6">
              <div className="space-y-6">
                {messages.map((m) => (
                  <div key={m.id} className="flex gap-4">
                    {m.user !== "System" && (
                      <Avatar className="h-9 w-9 shrink-0 border border-white/10">
                        <AvatarImage src={m.avatar} />
                        <AvatarFallback>{m.user.charAt(0)}</AvatarFallback>
                      </Avatar>
                    )}
                    <div className="min-w-0 flex-1">
                      {m.user === "System" ? (
                         <div className="flex items-center gap-3 py-2">
                           <div className="flex-1 h-px bg-white/5" />
                           <p className="text-[9px] text-white/20 font-bold uppercase tracking-[0.2em]">{m.text}</p>
                           <div className="flex-1 h-px bg-white/5" />
                         </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-primary">{m.user}</span>
                            <span className="text-[9px] text-white/20">{m.timestamp}</span>
                          </div>
                          <div className="bg-white/5 rounded-2xl p-3 text-sm text-white/80 leading-relaxed rounded-tl-none">
                            {m.text}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            </ScrollArea>

            <div className="p-5 border-t border-white/10 bg-black/40">
              {isChatDisabled ? (
                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-2xl text-center flex items-center justify-center gap-2">
                  <Lock className="h-4 w-4 text-destructive" />
                  <p className="text-[10px] font-bold text-destructive uppercase tracking-widest">Chat Locked by Host</p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="flex gap-3">
                  <Input 
                    placeholder="Contribute to the live chat..." 
                    className="bg-white/5 border-none h-12 rounded-2xl focus-visible:ring-1 focus-visible:ring-primary text-white pl-4"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <Button type="submit" size="icon" className="h-12 w-12 shrink-0 rounded-2xl shadow-lg shadow-primary/20">
                    <Send className="h-5 w-5" />
                  </Button>
                </form>
              )}
            </div>
          </aside>
        </div>

        {/* Controls Overlay */}
        <footer className="h-24 border-t border-white/10 bg-slate-900/90 backdrop-blur-2xl px-10 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-3">
            <Button 
              variant={isMicMuted ? "destructive" : "secondary"} 
              size="icon" 
              className="h-12 w-12 rounded-2xl transition-all active:scale-95"
              onClick={() => setIsMicMuted(!isMicMuted)}
            >
              {isMicMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
            <Button 
              variant={isCamOff ? "destructive" : "secondary"} 
              size="icon" 
              className="h-12 w-12 rounded-2xl transition-all active:scale-95"
              onClick={() => setIsCamOff(!isCamOff)}
            >
              {isCamOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
            </Button>
          </div>

          <div className="hidden md:flex items-center gap-6 bg-black/60 px-6 py-3 rounded-[32px] border border-white/10 shadow-inner">
             <div className="flex items-center gap-3 pr-6 border-r border-white/10">
                <div className="space-y-0.5">
                  <Label className="text-[9px] font-bold text-white/40 uppercase tracking-widest">All Audio</Label>
                  <p className="text-[10px] text-white/60 font-bold">{isOrganizerMuteAll ? "MUTED" : "LIVE"}</p>
                </div>
                <Switch 
                  checked={!isOrganizerMuteAll} 
                  onCheckedChange={(val) => setIsOrganizerMuteAll(!val)} 
                  className="data-[state=checked]:bg-primary"
                />
             </div>
             <div className="flex items-center gap-3 pr-6 border-r border-white/10">
                <div className="space-y-0.5">
                  <Label className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Video Feed</Label>
                  <p className="text-[10px] text-white/60 font-bold">{isOrganizerCamDisable ? "LOCKED" : "OPEN"}</p>
                </div>
                <Switch 
                  checked={!isOrganizerCamDisable} 
                  onCheckedChange={(val) => setIsOrganizerCamDisable(!val)}
                  className="data-[state=checked]:bg-primary"
                />
             </div>
             <div className="flex items-center gap-3">
                <div className="space-y-0.5">
                  <Label className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Global Chat</Label>
                  <p className="text-[10px] text-white/60 font-bold">{isChatDisabled ? "OFF" : "ON"}</p>
                </div>
                <Switch 
                  checked={!isChatDisabled} 
                  onCheckedChange={(val) => setIsChatDisabled(!val)}
                  className="data-[state=checked]:bg-primary"
                />
             </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="h-12 w-12 text-white/40 hover:text-white rounded-2xl hover:bg-white/5">
              <Settings2 className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" className="h-12 w-12 text-white/40 hover:text-white rounded-2xl hover:bg-white/5">
              <Shield className="h-6 w-6" />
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
    <div className="space-y-10 animate-in fade-in duration-500 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-headline font-bold text-foreground">Live Hub</h1>
          <p className="text-muted-foreground mt-2 text-lg">Real-time collaboration for the social impact community.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-2xl h-12 px-6 gap-2 border-none shadow-sm bg-white">
            <Clock className="h-4 w-4" /> Past Sessions
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center gap-3">
            <div className="h-3 w-3 rounded-full bg-destructive animate-pulse" />
            <h2 className="text-2xl font-headline font-bold">Broadcasting Now</h2>
          </div>
          
          <Card className="border-none shadow-xl rounded-3xl overflow-hidden group bg-white">
            <div className="relative aspect-video">
              <Image src="https://picsum.photos/seed/live/1200/675" alt="Live Now" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute top-6 left-6 flex gap-3">
                <Badge className="bg-destructive border-none text-white px-3 py-1 font-bold text-xs">LIVE</Badge>
                <Badge className="bg-black/40 border-none text-white backdrop-blur-md px-3 py-1 font-bold text-xs flex gap-2">
                  <Users className="h-3.5 w-3.5" /> 1.2k Viewing
                </Badge>
              </div>
              <div className="absolute bottom-8 left-8 right-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div className="space-y-2">
                    <Badge variant="secondary" className="bg-primary/20 text-primary-foreground border-none font-bold uppercase tracking-widest text-[10px]">Workshop</Badge>
                    <h3 className="text-3xl font-headline font-bold text-white">Fullstack Architecture for Global Impact</h3>
                    <p className="text-white/70 flex items-center gap-2">
                      <Avatar className="h-6 w-6 border border-white/20">
                        <AvatarImage src="https://picsum.photos/seed/instr/40/40" />
                      </Avatar>
                      Dr. Sarah Jenkins & The Core Team
                    </p>
                  </div>
                  <Button onClick={() => setIsLive(true)} className="rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold h-14 px-10 gap-3 shadow-2xl shadow-primary/40 text-lg">
                    <Play className="h-5 w-5 fill-current" /> Join Session
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Card className="border-none shadow-sm rounded-3xl bg-white p-6 flex flex-col justify-between group cursor-pointer hover:shadow-md transition-all">
                <div className="space-y-4">
                  <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                    <Trophy className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-xl">Weekly Hackathon</h4>
                    <p className="text-sm text-muted-foreground mt-1">Submit your code for the "Clean Water" initiative.</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-6 pt-6 border-t">
                  <span className="text-xs font-bold text-primary">View Leaderboard</span>
                  <ChevronRight className="h-4 w-4 text-primary" />
                </div>
             </Card>
             <Card className="border-none shadow-sm rounded-3xl bg-white p-6 flex flex-col justify-between group cursor-pointer hover:shadow-md transition-all">
                <div className="space-y-4">
                  <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-xl">Mentor Connect</h4>
                    <p className="text-sm text-muted-foreground mt-1">1-on-1 breakout rooms starting in 2 hours.</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-6 pt-6 border-t">
                  <span className="text-xs font-bold text-blue-500">Book Slot</span>
                  <ChevronRight className="h-4 w-4 text-blue-500" />
                </div>
             </Card>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="flex items-center gap-3">
             <Clock className="h-5 w-5 text-muted-foreground" />
             <h2 className="text-2xl font-headline font-bold">Upcoming</h2>
          </div>
          <div className="space-y-4">
            {[
              { title: "AI Ethics Panel", time: "Tomorrow, 2:00 PM", type: "Webinar" },
              { title: "React 19 Deep Dive", time: "Wed, 10:00 AM", type: "Workshop" },
              { title: "Grant Writing 101", time: "Friday, 4:00 PM", type: "Lecture" }
            ].map((event, i) => (
              <Card key={i} className="border-none shadow-sm rounded-2xl bg-white p-5 hover:bg-slate-50 transition-colors cursor-pointer group">
                <div className="flex justify-between items-start gap-4">
                   <div className="space-y-2">
                     <Badge variant="outline" className="text-[9px] uppercase font-bold tracking-widest text-muted-foreground border-slate-200">{event.type}</Badge>
                     <h5 className="font-bold leading-tight group-hover:text-primary transition-colors">{event.title}</h5>
                     <p className="text-xs text-muted-foreground flex items-center gap-2">
                       <Clock className="h-3 w-3" /> {event.time}
                     </p>
                   </div>
                   <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-slate-100"><Plus className="h-4 w-4" /></Button>
                </div>
              </Card>
            ))}
          </div>

          <Card className="border-none shadow-2xl rounded-3xl bg-slate-900 text-white overflow-hidden relative">
             <div className="p-8 space-y-6 relative z-10">
                <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center">
                  <Video className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-2xl font-headline font-bold">Host Your Own</h4>
                  <p className="text-sm text-white/60">Create a private session for your team or audience group.</p>
                </div>
                <Button onClick={() => setShowGoLiveModal(true)} variant="secondary" className="w-full h-12 rounded-2xl font-bold gap-2">
                  Initialize Session <ChevronRight className="h-4 w-4" />
                </Button>
             </div>
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -mr-16 -mt-16" />
          </Card>
        </div>
      </div>

      {/* Floating Go Live Button */}
      <Button 
        onClick={() => setShowGoLiveModal(true)}
        className="fixed bottom-10 right-10 h-20 w-20 rounded-[32px] shadow-[0_20px_50px_rgba(135,191,25,0.4)] p-0 transition-all hover:scale-110 active:scale-95 z-40 bg-primary hover:bg-primary/90 border-4 border-white"
      >
        <Radio className="h-8 w-8 text-white" />
        <span className="absolute -top-1 -right-1 flex h-5 w-5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-5 w-5 bg-white border-4 border-primary"></span>
        </span>
      </Button>

      {/* Go Live Modal */}
      <Dialog open={showGoLiveModal} onOpenChange={setShowGoLiveModal}>
        <DialogContent className="max-w-xl rounded-[40px] p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-10 bg-primary/5 border-b">
            <div className="flex items-center gap-4 mb-2">
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-white">
                <Radio className="h-5 w-5" />
              </div>
              <DialogTitle className="text-3xl font-headline font-bold">Configure Broadcast</DialogTitle>
            </div>
            <DialogDescription className="text-muted-foreground text-base">Set up your workspace and invite specific participants.</DialogDescription>
          </DialogHeader>

          <div className="p-10 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
            <div className="space-y-3">
              <Label className="font-bold text-base">Session Title</Label>
              <Input 
                placeholder="e.g. Interactive UI Workshop with Sarah" 
                className="h-14 rounded-2xl bg-slate-50 border-none px-6 text-lg focus-visible:ring-primary"
                value={sessionSettings.title}
                onChange={(e) => setSessionSettings({...sessionSettings, title: e.target.value})}
              />
            </div>

            <div className="space-y-4">
              <Label className="font-bold text-base">Privacy & Access Controls</Label>
              <RadioGroup 
                value={sessionSettings.privacy} 
                onValueChange={(val: "public" | "private") => setSessionSettings({...sessionSettings, privacy: val})}
                className="grid grid-cols-2 gap-4"
              >
                <div className={cn(
                  "flex items-center space-x-3 p-5 rounded-2xl border-2 transition-all cursor-pointer",
                  sessionSettings.privacy === "public" ? "border-primary bg-primary/5" : "border-slate-100 bg-slate-50 hover:bg-slate-100"
                )}>
                  <RadioGroupItem value="public" id="p-public" className="sr-only" />
                  <Label htmlFor="p-public" className="flex-1 cursor-pointer flex items-center gap-3">
                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", sessionSettings.privacy === "public" ? "bg-primary text-white" : "bg-white text-slate-400")}>
                      <Globe className="h-5 w-5" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-sm">Public</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Open to all</p>
                    </div>
                  </Label>
                </div>
                <div className={cn(
                  "flex items-center space-x-3 p-5 rounded-2xl border-2 transition-all cursor-pointer",
                  sessionSettings.privacy === "private" ? "border-primary bg-primary/5" : "border-slate-100 bg-slate-50 hover:bg-slate-100"
                )}>
                  <RadioGroupItem value="private" id="p-private" className="sr-only" />
                  <Label htmlFor="p-private" className="flex-1 cursor-pointer flex items-center gap-3">
                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", sessionSettings.privacy === "private" ? "bg-primary text-white" : "bg-white text-slate-400")}>
                      <Lock className="h-5 w-5" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-sm">Targeted</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Group access</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>

              {sessionSettings.privacy === "private" && (
                <div className="animate-in slide-in-from-top-2 duration-300 space-y-4 pt-4 border-t border-slate-100">
                   <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Select Recipient Group</Label>
                    <Select onValueChange={(val) => setSessionSettings({...sessionSettings, audienceGroup: val})}>
                      <SelectTrigger className="h-12 rounded-2xl bg-white shadow-sm border-slate-200 px-5">
                        <SelectValue placeholder="Choose target audience..." />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        {INITIAL_AUDIENCES.map(aud => (
                          <SelectItem key={aud.id} value={aud.id}>{aud.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="bg-slate-50 p-5 rounded-2xl border border-dashed border-slate-200 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold">Create New Segment</p>
                      <p className="text-xs text-muted-foreground">Define a temporary group for this session.</p>
                    </div>
                    <Button variant="outline" size="sm" className="rounded-xl border-primary text-primary hover:bg-primary/5 font-bold h-9">
                      <Plus className="h-4 w-4 mr-1" /> New Group
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <Label className="font-bold text-base">Session Engagement Settings</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center justify-between p-5 rounded-2xl border-2 border-slate-100 bg-slate-50/50">
                  <div className="space-y-0.5">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2"><MessageSquare className="h-3 w-3" /> Live Chat</Label>
                    <p className="text-[10px] text-muted-foreground">Enable participant discussion.</p>
                  </div>
                  <Switch 
                    checked={sessionSettings.enableChat} 
                    onCheckedChange={(val) => setSessionSettings({...sessionSettings, enableChat: val})} 
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
                <div className="flex items-center justify-between p-5 rounded-2xl border-2 border-slate-100 bg-slate-50/50">
                  <div className="space-y-0.5">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2"><Mic className="h-3 w-3" /> Participant Voice</Label>
                    <p className="text-[10px] text-muted-foreground">Allow viewers to speak.</p>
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

          <DialogFooter className="p-10 bg-slate-50 border-t gap-4">
            <Button variant="ghost" onClick={() => setShowGoLiveModal(false)} className="rounded-2xl font-bold h-12 px-8">Discard</Button>
            <Button onClick={handleStartSession} className="rounded-2xl px-10 h-12 font-bold gap-2 shadow-xl shadow-primary/20 flex-1 md:flex-none">
              <Radio className="h-5 w-5" /> Launch Live Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
