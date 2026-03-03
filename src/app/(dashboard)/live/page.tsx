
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
  History,
  Radio,
  Plus,
  X,
  Mic,
  MicOff,
  VideoOff,
  MessageSquare,
  Send,
  MoreVertical,
  LogOut,
  Shield,
  UserPlus,
  Settings2,
  Lock,
  Globe
} from "lucide-react"
import Image from "next/image"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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

// --- Mock Data & Types ---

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

// --- Components ---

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
    const names = ["Sarah J.", "David M.", "Elena V.", "Mark T."]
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
              <p className="text-[10px] text-white/50 uppercase tracking-widest font-bold">Host: John Smith • {participants.length} Viewing</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <Badge variant="outline" className="border-white/20 text-white/70">
               {sessionSettings.privacy === 'public' ? <Globe className="h-3 w-3 mr-1" /> : <Lock className="h-3 w-3 mr-1" />}
               {sessionSettings.privacy.toUpperCase()}
             </Badge>
             <Button variant="destructive" size="sm" onClick={endSession} className="rounded-xl font-bold gap-2">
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
              "grid-cols-2 lg:grid-cols-3"
            )}>
              {participants.map((p, idx) => (
                <div key={p.id} className="relative aspect-video rounded-3xl bg-slate-900 overflow-hidden border border-white/5 group shadow-2xl">
                  {p.isCamOn && !isOrganizerCamDisable ? (
                    <div className="w-full h-full relative">
                       <Image 
                        src={`https://picsum.photos/seed/vid-${p.id}/800/450`} 
                        alt={p.name} 
                        fill 
                        className="object-cover opacity-80"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/50">
                      <Avatar className="h-20 w-20 border-4 border-white/10">
                        <AvatarImage src={p.avatar} />
                        <AvatarFallback>{p.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <VideoOff className="h-6 w-6 text-white/20 mt-4" />
                    </div>
                  )}
                  <div className="absolute bottom-4 left-4 flex items-center gap-2">
                    <Badge className="bg-black/40 backdrop-blur-md border-none text-[10px] font-bold py-1 px-3">
                      {p.name}
                    </Badge>
                    {!p.isMicOn || isOrganizerMuteAll ? (
                      <div className="h-6 w-6 rounded-full bg-destructive/80 flex items-center justify-center text-white">
                        <MicOff className="h-3 w-3" />
                      </div>
                    ) : (
                      <div className="h-6 w-6 rounded-full bg-primary/80 flex items-center justify-center text-white">
                        <Mic className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {/* Join Mock Button (Hidden in production logic) */}
              <button 
                onClick={addMockParticipant}
                className="aspect-video rounded-3xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center hover:bg-white/5 transition-colors group"
              >
                <UserPlus className="h-8 w-8 text-white/20 group-hover:text-primary transition-colors" />
                <p className="text-xs font-bold text-white/20 group-hover:text-white mt-2">Add Mock User</p>
              </button>
            </div>
          </main>

          {/* Chat Sidebar */}
          <aside className="w-full lg:w-[350px] flex flex-col border-l border-white/10 bg-slate-900 shrink-0">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-headline font-bold flex items-center gap-2">
                <MessageSquare className="h-4 w-4" /> Live Chat
              </h3>
              <Badge variant="secondary" className="bg-white/5 text-white/50 border-none">
                {messages.length}
              </Badge>
            </div>
            
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((m) => (
                  <div key={m.id} className="flex gap-3">
                    {m.user !== "System" && (
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarImage src={m.avatar} />
                        <AvatarFallback>{m.user.charAt(0)}</AvatarFallback>
                      </Avatar>
                    )}
                    <div className="min-w-0 flex-1">
                      {m.user === "System" ? (
                         <p className="text-[10px] text-center text-white/30 font-bold uppercase py-2 border-y border-white/5">{m.text}</p>
                      ) : (
                        <>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-primary">{m.user}</span>
                            <span className="text-[9px] text-white/30">{m.timestamp}</span>
                          </div>
                          <p className="text-sm text-white/80 leading-snug mt-1">{m.text}</p>
                        </>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            </ScrollArea>

            <div className="p-4 border-t border-white/10 bg-black/20">
              {isChatDisabled ? (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-center">
                  <p className="text-[10px] font-bold text-destructive uppercase">Chat is currently disabled</p>
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <Input 
                    placeholder="Type a message..." 
                    className="bg-white/5 border-none h-10 rounded-xl focus-visible:ring-1 focus-visible:ring-primary text-white"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <Button type="submit" size="icon" className="h-10 w-10 shrink-0 rounded-xl">
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              )}
            </div>
          </aside>
        </div>

        {/* Controls Overlay */}
        <footer className="h-20 border-t border-white/10 bg-slate-900/80 backdrop-blur-xl px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Button 
              variant={isMicMuted ? "destructive" : "secondary"} 
              size="icon" 
              className="h-12 w-12 rounded-2xl"
              onClick={() => setIsMicMuted(!isMicMuted)}
            >
              {isMicMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
            <Button 
              variant={isCamOff ? "destructive" : "secondary"} 
              size="icon" 
              className="h-12 w-12 rounded-2xl"
              onClick={() => setIsCamOff(!isCamOff)}
            >
              {isCamOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
            </Button>
          </div>

          <div className="flex items-center gap-4 bg-black/40 p-2 rounded-3xl border border-white/5">
             <div className="flex items-center gap-2 px-3 border-r border-white/10">
                <Label className="text-[10px] font-bold text-white/50 uppercase">Mute All</Label>
                <Switch 
                  checked={isOrganizerMuteAll} 
                  onCheckedChange={setIsOrganizerMuteAll} 
                  className="scale-75"
                />
             </div>
             <div className="flex items-center gap-2 px-3 border-r border-white/10">
                <Label className="text-[10px] font-bold text-white/50 uppercase">Lock Cams</Label>
                <Switch 
                  checked={isOrganizerCamDisable} 
                  onCheckedChange={setIsOrganizerCamDisable}
                  className="scale-75"
                />
             </div>
             <div className="flex items-center gap-2 px-3">
                <Label className="text-[10px] font-bold text-white/50 uppercase">Chat</Label>
                <Switch 
                  checked={!isChatDisabled} 
                  onCheckedChange={(val) => setIsChatDisabled(!val)}
                  className="scale-75"
                />
             </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-white/50 hover:text-white rounded-xl">
              <Settings2 className="h-5 w-5" />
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
    <div className="space-y-8 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-headline font-bold text-foreground">Live Events & Broadcasts</h1>
          <p className="text-muted-foreground mt-1">Connect in real-time with instructors and the community.</p>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <Radio className="h-5 w-5 text-destructive animate-pulse" />
          <h2 className="text-xl font-headline font-bold">Happening Now</h2>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <Card className="xl:col-span-2 border-none shadow-lg rounded-2xl overflow-hidden group">
            <div className="relative aspect-video">
              <Image src="https://picsum.photos/seed/live/800/450" alt="Live Now" fill className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute top-4 left-4 flex gap-2">
                <Badge className="bg-destructive border-none text-white animate-pulse">LIVE</Badge>
                <Badge className="bg-black/40 border-none text-white backdrop-blur-sm"><Users className="h-3 w-3 mr-1" /> 142 Viewing</Badge>
              </div>
              <div className="absolute bottom-6 left-6 right-6">
                <h3 className="text-2xl font-headline font-bold text-white mb-2">Building Next-Gen Charity Apps</h3>
                <div className="flex items-center justify-between">
                  <p className="text-white/80">with David Miller</p>
                  <Button onClick={() => setIsLive(true)} className="rounded-xl bg-primary hover:bg-primary/90 text-white font-bold h-11 px-8 gap-2">
                    <Play className="h-4 w-4 fill-current" /> Join Now
                  </Button>
                </div>
              </div>
            </div>
          </Card>
          
          <Card className="border-none shadow-sm rounded-xl bg-white overflow-hidden">
            <CardHeader className="bg-primary/5 pb-4">
              <CardTitle className="font-headline text-lg flex items-center gap-2">
                <Trophy className="h-5 w-5 text-primary" /> Active Competition
              </CardTitle>
              <CardDescription>Code for Good Challenge #12</CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="divide-y divide-background">
                {[1, 2, 3].map((rank) => (
                  <div key={rank} className="py-3 flex items-center gap-4">
                    <span className="font-bold text-primary">{rank}</span>
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={`https://picsum.photos/seed/u${rank}/40/40`} />
                    </Avatar>
                    <span className="flex-1 text-sm font-bold">User {rank}</span>
                    <span className="text-sm text-primary font-bold">{2000 - rank * 100} pts</span>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full rounded-xl">View Leaderboard</Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Floating Go Live Button */}
      <Button 
        onClick={() => setShowGoLiveModal(true)}
        className="fixed bottom-8 right-8 h-16 w-16 rounded-full shadow-2xl shadow-primary/40 p-0 transition-transform hover:scale-110 active:scale-95 z-40"
      >
        <Radio className="h-7 w-7" />
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-white"></span>
        </span>
      </Button>

      {/* Go Live Modal */}
      <Dialog open={showGoLiveModal} onOpenChange={setShowGoLiveModal}>
        <DialogContent className="max-w-xl rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-8 bg-primary/5 border-b">
            <DialogTitle className="text-2xl font-headline font-bold">Configure Broadcast</DialogTitle>
            <DialogDescription>Set up your live session and invite participants.</DialogDescription>
          </DialogHeader>

          <div className="p-8 space-y-6">
            <div className="space-y-2">
              <Label className="font-bold">Session Title</Label>
              <Input 
                placeholder="e.g. Weekly Q&A Session" 
                className="h-12 rounded-xl"
                value={sessionSettings.title}
                onChange={(e) => setSessionSettings({...sessionSettings, title: e.target.value})}
              />
            </div>

            <div className="space-y-4">
              <Label className="font-bold">Privacy & Audience</Label>
              <RadioGroup 
                value={sessionSettings.privacy} 
                onValueChange={(val: "public" | "private") => setSessionSettings({...sessionSettings, privacy: val})}
                className="flex gap-6"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="public" id="p-public" />
                  <Label htmlFor="p-public" className="cursor-pointer">Public (Anyone)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="private" id="p-private" />
                  <Label htmlFor="p-private" className="cursor-pointer">Private (Groups)</Label>
                </div>
              </RadioGroup>

              {sessionSettings.privacy === "private" && (
                <div className="animate-in slide-in-from-top-2 duration-300">
                   <Select onValueChange={(val) => setSessionSettings({...sessionSettings, audienceGroup: val})}>
                    <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue placeholder="Select Audience Group" />
                    </SelectTrigger>
                    <SelectContent>
                      {INITIAL_AUDIENCES.map(aud => (
                        <SelectItem key={aud.id} value={aud.id}>{aud.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="link" className="text-xs font-bold text-primary p-0 mt-2 h-auto" onClick={() => toast({ title: "Redirecting...", description: "Head to Audience Manager to create new groups." })}>
                    <Plus className="h-3 w-3 mr-1" /> Create New Group
                  </Button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-4 rounded-xl border bg-slate-50/50">
                <div className="space-y-0.5">
                  <Label className="text-xs font-bold uppercase text-muted-foreground">Enable Chat</Label>
                  <p className="text-[10px] text-muted-foreground">Allow viewers to message.</p>
                </div>
                <Switch 
                  checked={sessionSettings.enableChat} 
                  onCheckedChange={(val) => setSessionSettings({...sessionSettings, enableChat: val})} 
                />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl border bg-slate-50/50">
                <div className="space-y-0.5">
                  <Label className="text-xs font-bold uppercase text-muted-foreground">Participant Mic</Label>
                  <p className="text-[10px] text-muted-foreground">Allow voice interaction.</p>
                </div>
                <Switch 
                  checked={sessionSettings.allowMic} 
                  onCheckedChange={(val) => setSessionSettings({...sessionSettings, allowMic: val})} 
                />
              </div>
            </div>
          </div>

          <DialogFooter className="p-6 bg-slate-50 border-t gap-3">
            <Button variant="ghost" onClick={() => setShowGoLiveModal(false)} className="rounded-xl font-bold">Cancel</Button>
            <Button onClick={handleStartSession} className="rounded-xl px-8 font-bold gap-2">
              <Radio className="h-4 w-4" /> Start Live Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
