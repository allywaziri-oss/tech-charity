"use client"

import * as React from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Users, 
  Plus, 
  Search, 
  Trash2, 
  Edit3,
  Mail,
  Shield,
  Filter,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
  UserPlus,
  Check
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

type Audience = {
  id: string
  name: string
  description: string
  memberCount: number
  lastUpdated: string
}

type UserRecord = {
  id: string
  name: string
  email: string
  avatar: string
  audiences: string[]
}

const initialAudiences: Audience[] = [
  { id: "aud-1", name: "New Hires", description: "Employees onboarded in the last 30 days.", memberCount: 2, lastUpdated: "2 days ago" },
  { id: "aud-2", name: "Senior Leadership", description: "Management and department heads.", memberCount: 1, lastUpdated: "1 week ago" },
  { id: "aud-3", name: "Technical Staff", description: "Engineers, analysts, and IT support.", memberCount: 2, lastUpdated: "Just now" },
]

const initialUsers: UserRecord[] = [
  { id: "u-1", name: "Alice Chen", email: "alice.c@techcharity.org", avatar: "https://picsum.photos/seed/u1/40/40", audiences: ["Technical Staff", "New Hires"] },
  { id: "u-2", name: "Marco Ross", email: "marco.r@techcharity.org", avatar: "https://picsum.photos/seed/u2/40/40", audiences: ["Technical Staff"] },
  { id: "u-3", name: "Sarah Jenkins", email: "sarah.j@techcharity.org", avatar: "https://picsum.photos/seed/u3/40/40", audiences: ["Senior Leadership"] },
  { id: "u-4", name: "David Miller", email: "david.m@techcharity.org", avatar: "https://picsum.photos/seed/u4/40/40", audiences: ["New Hires"] },
]

export default function AudienceManagement() {
  const [audiences, setAudiences] = React.useState(initialAudiences)
  const [users, setUsers] = React.useState(initialUsers)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [activeTab, setActiveTab] = React.useState("groups")
  const [selectedAudience, setSelectedAudience] = React.useState<Audience | null>(null)
  const [memberSearchQuery, setMemberSearchQuery] = React.useState("")

  const handleAddAudience = () => {
    toast({ title: "Feature Pending", description: "Audience creation logic would connect to your database here." })
  }

  const toggleUserAudience = (userId: string, audienceName: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const has = u.audiences.includes(audienceName)
        const newAudiences = has 
          ? u.audiences.filter(a => a !== audienceName) 
          : [...u.audiences, audienceName]
        
        return {
          ...u,
          audiences: newAudiences
        }
      }
      return u
    }))

    // Update member count in audiences state
    setAudiences(prev => prev.map(aud => {
      if (aud.name === audienceName) {
        const count = users.filter(u => {
          if (u.id === userId) {
            return !u.audiences.includes(audienceName) // Logic inverted because we are checking state before the update above is finished in this scope
          }
          return u.audiences.includes(audienceName)
        }).length
        return { ...aud, memberCount: count }
      }
      return aud
    }))
  }

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const audienceMembers = users.filter(u => 
    selectedAudience && u.audiences.includes(selectedAudience.name)
  )

  const filteredMembersForManage = users.filter(u => 
    u.name.toLowerCase().includes(memberSearchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(memberSearchQuery.toLowerCase())
  )

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-headline font-bold text-foreground">Audience Manager</h1>
          <p className="text-muted-foreground mt-1">Define and manage segment groups for targeted curriculum deployment.</p>
        </div>
        <Button onClick={handleAddAudience} className="rounded-xl gap-2 h-11 px-6 font-bold shadow-lg shadow-primary/20">
          <Plus className="h-5 w-5" /> Create Group
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-white/50 border p-1 rounded-2xl h-12 w-full sm:w-auto">
          <TabsTrigger value="groups" className="rounded-xl px-8 font-bold">Audience Groups</TabsTrigger>
          <TabsTrigger value="users" className="rounded-xl px-8 font-bold">User Mapping</TabsTrigger>
        </TabsList>

        <TabsContent value="groups" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {audiences.map((aud) => (
              <Card 
                key={aud.id} 
                className="border-none shadow-sm rounded-2xl bg-white group hover:shadow-md transition-all cursor-pointer relative"
                onClick={() => setSelectedAudience(aud)}
              >
                <CardHeader className="pb-3 flex flex-row items-start justify-between">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Users className="h-6 w-6" />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-xl">
                      <DropdownMenuItem className="gap-2" onClick={(e) => { e.stopPropagation(); toast({ title: "Edit Group", description: "Editing audience details..." }); }}><Edit3 className="h-4 w-4" /> Edit Details</DropdownMenuItem>
                      <DropdownMenuItem className="gap-2" onClick={(e) => { e.stopPropagation(); setSelectedAudience(aud); }}><UserPlus className="h-4 w-4" /> Manage Members</DropdownMenuItem>
                      <DropdownMenuItem className="gap-2 text-destructive" onClick={(e) => { e.stopPropagation(); toast({ title: "Delete", description: "Group marked for deletion." }); }}><Trash2 className="h-4 w-4" /> Delete Group</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="text-lg font-headline font-bold">{aud.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{aud.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <div className="flex -space-x-2">
                      {users.filter(u => u.audiences.includes(aud.name)).slice(0, 3).map((u, i) => (
                        <Avatar key={u.id} className="h-7 w-7 border-2 border-white">
                          <AvatarImage src={u.avatar} />
                          <AvatarFallback>{u.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                      ))}
                      {aud.memberCount > 3 && (
                        <div className="h-7 w-7 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-500">
                          +{aud.memberCount - 3}
                        </div>
                      )}
                    </div>
                    <Badge variant="secondary" className="bg-primary/5 text-primary border-none text-[10px] font-bold">
                      {aud.memberCount} Members
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          <Card className="border-none shadow-sm rounded-2xl bg-white overflow-hidden">
            <CardHeader className="border-b border-slate-50 px-6 py-4 flex flex-row items-center justify-between">
              <div className="flex-1 max-w-sm relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search users by name or email..." 
                  className="pl-9 h-10 rounded-xl bg-slate-50/50 border-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-3">
                 <Button variant="outline" size="sm" className="rounded-xl gap-2 font-bold h-9">
                   <Filter className="h-4 w-4" /> Filter Group
                 </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-50 text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
                      <th className="px-6 py-4">User Identity</th>
                      <th className="px-6 py-4">Assigned Groups</th>
                      <th className="px-6 py-4 text-right">Bulk Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 border">
                              <AvatarImage src={user.avatar} />
                              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-bold">{user.name}</p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Mail className="h-3 w-3" /> {user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-2">
                            {audiences.map(aud => (
                              <Badge 
                                key={aud.id}
                                onClick={() => toggleUserAudience(user.id, aud.name)}
                                variant={user.audiences.includes(aud.name) ? "default" : "outline"}
                                className={cn(
                                  "cursor-pointer transition-all h-6 text-[10px] font-bold uppercase tracking-wider",
                                  !user.audiences.includes(aud.name) && "border-slate-200 text-slate-400 hover:text-primary hover:border-primary/50"
                                )}
                              >
                                {user.audiences.includes(aud.name) && <CheckCircle2 className="h-3 w-3 mr-1" />}
                                {aud.name}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-xl">
                              <DropdownMenuItem className="gap-2"><Shield className="h-4 w-4" /> Edit Permissions</DropdownMenuItem>
                              <DropdownMenuItem className="gap-2 text-destructive"><XCircle className="h-4 w-4" /> Deactivate User</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Member Management Dialog */}
      <Dialog open={!!selectedAudience} onOpenChange={(open) => !open && setSelectedAudience(null)}>
        <DialogContent className="max-w-2xl rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-8 bg-primary/5 border-b">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-headline font-bold">Manage Members: {selectedAudience?.name}</DialogTitle>
                <DialogDescription className="text-muted-foreground mt-1">
                  Add or remove users from this segment group.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="p-0 flex flex-col h-[500px]">
            <div className="p-6 border-b bg-white flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search users to add or remove..." 
                  className="pl-9 h-11 rounded-xl bg-slate-50 border-none"
                  value={memberSearchQuery}
                  onChange={(e) => setMemberSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                <Badge variant="secondary" className="bg-primary/5 text-primary border-none">
                  {users.filter(u => selectedAudience && u.audiences.includes(selectedAudience.name)).length} Enrolled
                </Badge>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
              {filteredMembersForManage.map((user) => {
                const isMember = selectedAudience && user.audiences.includes(selectedAudience.name)
                return (
                  <div 
                    key={user.id} 
                    className={cn(
                      "flex items-center justify-between p-4 rounded-2xl transition-all cursor-pointer group",
                      isMember ? "bg-primary/5" : "hover:bg-slate-50"
                    )}
                    onClick={() => selectedAudience && toggleUserAudience(user.id, selectedAudience.name)}
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-bold">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {isMember ? (
                        <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-white">
                          <Check className="h-4 w-4" />
                        </div>
                      ) : (
                        <div className="h-8 w-8 rounded-full border-2 border-slate-200 group-hover:border-primary/50 flex items-center justify-center transition-colors">
                          <Plus className="h-4 w-4 text-slate-300 group-hover:text-primary" />
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="p-6 bg-slate-50 border-t flex justify-end">
            <Button onClick={() => setSelectedAudience(null)} className="rounded-xl px-8 font-bold">Done</Button>
          </div>
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
    </div>
  )
}
