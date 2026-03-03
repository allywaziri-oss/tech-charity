
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Download, Share2, Trophy, ShieldCheck, Award, Calendar, User } from "lucide-react"
import { toast } from "@/hooks/use-toast"

const earnedCertificates = [
  {
    id: "CERT-10293",
    title: "Professional Next.js Architecture",
    date: "Oct 24, 2024",
    grade: "94%",
    instructor: "Sarah Jenkins",
    image: "https://picsum.photos/seed/cert1/800/600"
  }
]

export default function CertificatesPage() {
  const handleDownload = (id: string) => {
    toast({
      title: "Generating PDF...",
      description: `Preparing certificate ${id} for download.`
    })
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-headline font-bold">My Achievements</h1>
          <p className="text-muted-foreground">Manage and share your professional certifications.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {earnedCertificates.map((cert) => (
          <Card key={cert.id} className="border-none shadow-xl rounded-3xl overflow-hidden bg-white group">
            <div className="relative aspect-[1.4/1] bg-slate-50 p-12 flex flex-col items-center justify-center border-b">
              {/* Designed Certificate Template */}
              <div className="absolute inset-0 border-[20px] border-primary/5 pointer-events-none" />
              <div className="absolute inset-4 border-[2px] border-primary/20 pointer-events-none border-dashed rounded-xl" />
              
              <div className="text-center space-y-6 relative z-10">
                <div className="flex justify-center mb-8">
                  <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Award className="h-12 w-12" />
                  </div>
                </div>
                <h2 className="text-xs uppercase tracking-[0.3em] font-bold text-muted-foreground">Certificate of Completion</h2>
                <h3 className="text-3xl font-headline font-bold text-foreground">John Smith</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Has successfully demonstrated professional competency in
                </p>
                <h4 className="text-2xl font-headline font-bold text-primary">{cert.title}</h4>
                <div className="flex justify-center gap-12 pt-8">
                  <div className="text-center">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Date Awarded</p>
                    <p className="text-sm font-bold">{cert.date}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Verify ID</p>
                    <p className="text-sm font-bold">{cert.id}</p>
                  </div>
                </div>
              </div>

              {/* Decorative Elements */}
              <ShieldCheck className="absolute bottom-12 right-12 h-16 w-16 text-primary/10 rotate-12" />
              <Trophy className="absolute top-12 left-12 h-16 w-16 text-primary/10 -rotate-12" />
            </div>
            
            <CardContent className="p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase">Verified Signature</Badge>
                  <span className="text-xs text-muted-foreground font-bold italic">Grade: {cert.grade}</span>
                </div>
                <p className="text-sm font-medium">Instructor: {cert.instructor}</p>
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                <Button variant="outline" className="flex-1 sm:flex-none rounded-xl gap-2 font-bold" onClick={() => handleDownload(cert.id)}>
                  <Download className="h-4 w-4" /> Download PDF
                </Button>
                <Button className="flex-1 sm:flex-none rounded-xl gap-2 font-bold">
                  <Share2 className="h-4 w-4" /> Share
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {earnedCertificates.length === 0 && (
          <Card className="border-none shadow-sm rounded-3xl p-12 text-center bg-white">
            <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-6">
              <Award className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <h3 className="text-2xl font-headline font-bold mb-2">No Certificates Yet</h3>
            <p className="text-muted-foreground mb-8">Complete a course and pass the final exam to earn your first certification.</p>
            <Button asChild className="rounded-2xl h-12 px-8 font-bold">
              <Link href="/catalog">Browse Courses</Link>
            </Button>
          </Card>
        )}
      </div>
    </div>
  )
}
