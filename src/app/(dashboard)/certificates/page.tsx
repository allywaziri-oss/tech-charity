
"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Download, Share2, Trophy, ShieldCheck, Award } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import Link from "next/link"

const earnedCertificates = [
  {
    id: "CERT-10293",
    title: "Professional Next.js Architecture",
    date: "Oct 24, 2024",
    grade: "94%",
    instructor: "Sarah Jenkins",
    studentName: "John Smith"
  }
]

export default function CertificatesPage() {
  const handleDownload = (id: string) => {
    toast({
      title: "Preparing Download",
      description: "Formatting certificate for A4 PDF export..."
    })
    // In a browser environment, the most reliable A4 download for a prototype 
    // without heavy server-side PDF generators is triggering the print dialog 
    // with specific A4 media query styles.
    setTimeout(() => {
      window.print();
    }, 500);
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 no-print">
        <div>
          <h1 className="text-3xl font-headline font-bold">My Achievements</h1>
          <p className="text-muted-foreground">Manage and export your professional certifications in A4 format.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 no-print">
        {earnedCertificates.map((cert) => (
          <Card key={cert.id} className="border-none shadow-xl rounded-3xl overflow-hidden bg-white group">
            <div className="relative aspect-[1.414/1] bg-slate-50 p-8 flex flex-col items-center justify-center border-b">
              {/* Preview UI */}
              <div className="absolute inset-0 border-[12px] border-primary/5 pointer-events-none" />
              <div className="text-center space-y-4 scale-75 sm:scale-100">
                <Award className="h-12 w-12 text-primary mx-auto mb-2" />
                <h2 className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Certificate of Completion</h2>
                <h3 className="text-2xl font-headline font-bold text-foreground">{cert.studentName}</h3>
                <p className="text-xs text-muted-foreground">for completing</p>
                <h4 className="text-xl font-headline font-bold text-primary">{cert.title}</h4>
              </div>
            </div>
            
            <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase">Verified ID: {cert.id}</Badge>
                </div>
                <p className="text-xs text-muted-foreground font-medium">Awarded on {cert.date}</p>
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                <Button variant="outline" className="flex-1 sm:flex-none rounded-xl gap-2 font-bold" onClick={() => handleDownload(cert.id)}>
                  <Download className="h-4 w-4" /> Download PDF (A4)
                </Button>
                <Button className="flex-1 sm:flex-none rounded-xl gap-2 font-bold">
                  <Share2 className="h-4 w-4" /> Share
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {earnedCertificates.length === 0 && (
          <Card className="border-none shadow-sm rounded-3xl p-12 text-center bg-white col-span-full">
            <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-6">
              <Award className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <h3 className="text-2xl font-headline font-bold mb-2">No Certificates Yet</h3>
            <p className="text-muted-foreground mb-8">Complete your final exam to unlock your professional certificates.</p>
            <Button asChild className="rounded-2xl h-12 px-8 font-bold">
              <Link href="/catalog">Browse Courses</Link>
            </Button>
          </Card>
        )}
      </div>

      {/* HIDDEN PRINT-ONLY SECTION (A4 Landscape) */}
      <div className="print-only hidden print:block">
        {earnedCertificates.map((cert) => (
          <div key={`print-${cert.id}`} className="a4-certificate-container">
            <div className="a4-inner-border">
              <div className="a4-content text-center space-y-8">
                <div className="flex justify-center mb-6">
                  <div className="h-32 w-32 rounded-full bg-primary/5 flex items-center justify-center text-primary border-4 border-primary/20">
                    <Award className="h-20 w-20" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-lg uppercase tracking-[0.4em] font-bold text-slate-400">Certificate of Completion</h2>
                  <p className="text-slate-500 font-medium">This is to certify that</p>
                </div>

                <h1 className="text-6xl font-headline font-bold text-slate-900 border-b-2 border-primary/20 pb-4 inline-block px-12">
                  {cert.studentName}
                </h1>

                <div className="space-y-4">
                  <p className="text-slate-500 text-lg">has successfully demonstrated professional competency in</p>
                  <h2 className="text-4xl font-headline font-bold text-primary">{cert.title}</h2>
                </div>

                <div className="grid grid-cols-3 gap-12 pt-16">
                  <div className="text-center space-y-1">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Date Awarded</p>
                    <p className="text-lg font-bold text-slate-800">{cert.date}</p>
                    <div className="w-full h-px bg-slate-200 mt-2" />
                  </div>
                  <div className="flex flex-col items-center justify-center">
                    <ShieldCheck className="h-20 w-20 text-primary/10" />
                    <p className="text-[8px] font-mono text-slate-400 mt-2">{cert.id}</p>
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Instructor Signature</p>
                    <p className="text-lg font-serif italic text-slate-800">{cert.instructor}</p>
                    <div className="w-full h-px bg-slate-200 mt-2" />
                  </div>
                </div>
              </div>

              {/* Decorative Corners */}
              <div className="absolute top-0 left-0 w-32 h-32 border-t-8 border-l-8 border-primary/10 rounded-tl-3xl" />
              <div className="absolute top-0 right-0 w-32 h-32 border-t-8 border-r-8 border-primary/10 rounded-tr-3xl" />
              <div className="absolute bottom-0 left-0 w-32 h-32 border-b-8 border-l-8 border-primary/10 rounded-bl-3xl" />
              <div className="absolute bottom-0 right-0 w-32 h-32 border-b-8 border-r-8 border-primary/10 rounded-br-3xl" />
            </div>
          </div>
        ))}
      </div>

      <style jsx global>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          
          @page {
            size: A4 landscape;
            margin: 0;
          }

          body {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }

          .a4-certificate-container {
            width: 297mm;
            height: 210mm;
            padding: 15mm;
            box-sizing: border-box;
            background: white;
            position: relative;
            overflow: hidden;
          }

          .a4-inner-border {
            width: 100%;
            height: 100%;
            border: 2px solid #e2e8f0;
            border-radius: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            box-sizing: border-box;
            padding: 40px;
          }
        }
      `}</style>
    </div>
  )
}
