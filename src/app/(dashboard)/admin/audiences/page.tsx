
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Users, 
  Plus, 
  Search, 
  MoreVertical, 
  UserPlus, 
  Trash2, 
  Edit3,
  Mail,
  Shield,
  Filter,
  CheckCircle2,
  XCircle,
  MoreHorizontal
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
  { id: "aud-1", name: "New Hires", description: "Employees onboarded in the last 30 days.", memberCount: 24, lastUpdated: "2 days ago" },
  { id: "aud-2", name: "Senior Leadership", description: "Management and department heads.", memberCount: 12, lastUpdated: "1 week ago" },
  { id: "aud-3", name: "Technical Staff", description: "Engineers, analysts, and IT support.", memberCount: 86, lastUpdated: "Just now" },
]

const initialUsers: UserRecord[] = [
  { id: "u-1", name: "Alice Chen", email: "alice.c@techcharity.org", avatar: "https://picsum.photos/seed/u1/40/40", audiences: ["Technical Staff", "New Hires"] },
  { id: "u-2", name: "Marco Ross", email: "marco.r@techcharity.org", avatar: "https://picsum.photos/seed/u2/40/40", audiences: ["Technical Staff"] },
  { id: "u-3", name: "Sarah Jenkins", email: "sarah.j@techcharity.org", avatar: "https://picsum.photos/seed/u3/40/40", audiences: ["Senior Leadership"] },
]

export default function AudienceManagement() {
  const [audiences, setAudiences] = React.useState(initialAudiences)
  const [users, setUsers] = React.useState(initialUsers)
  const [searchQuery, setSearchQuery] = React.useState("")

  const handleAddAudience = () => {
    toast({ title: "Feature Pending", description: "Audience creation logic would connect to your database here." })
  }

  const toggleUserAudience = (userId: string, audienceName: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const has = u.audiences.includes(audienceName)
        return {
          ...u,
          audiences: has ? u.audiences.filter(a => a !== audienceName) : [...u.audiences, audienceName]
        }
      }
      return u
    }))
  }

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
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

      <Tabs defaultValue="groups" className="space-y-6">
        <TabsList className="bg-white/50 border p-1 rounded-2xl h-12 w-full sm:w-auto">
          <TabsTrigger value="groups" className="rounded-xl px-8 font-bold">Audience Groups</TabsTrigger>
          <TabsTrigger value="users" className="rounded-xl px-8 font-bold">User Mapping</TabsTrigger>
        </TabsList>

        <TabsContent value="groups" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {audiences.map((aud) => (
              <Card key={aud.id} className="border-none shadow-sm rounded-2xl bg-white group hover:shadow-md transition-all">
                <CardHeader className="pb-3 flex flex-row items-start justify-between">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Users className="h-6 w-6" />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-xl">
                      <DropdownMenuItem className="gap-2"><Edit3 className="h-4 w-4" /> Edit Details</DropdownMenuItem>
                      <DropdownMenuItem className="gap-2"><UserPlus className="h-4 w-4" /> Add Members</DropdownMenuItem>
                      <DropdownMenuItem className="gap-2 text-destructive"><Trash2 className="h-4 w-4" /> Delete Group</DropdownMenuItem>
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
                      {[1, 2, 3].map(i => (
                        <Avatar key={i} className="h-7 w-7 border-2 border-white">
                          <AvatarImage src={`https://picsum.photos/seed/u${i}/30/30`} />
                        </Avatar>
                      ))}
                      <div className="h-7 w-7 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-500">
                        +{aud.memberCount - 3}
                      </div>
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
    </div>
  )
}
