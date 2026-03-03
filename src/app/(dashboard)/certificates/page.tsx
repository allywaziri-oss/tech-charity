
"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Download, Share2, Award, ShieldCheck, Loader2, Sparkles } from "lucide-react"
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
  },
  {
    id: "CERT-10294",
    title: "UI Design for Social Good",
    date: "Nov 02, 2024",
    grade: "88%",
    instructor: "David Miller",
    studentName: "John Smith"
  }
]

export default function CertificatesPage() {
  const [isDownloading, setIsDownloading] = React.useState<string | null>(null);

  const handleDownload = async (certId: string) => {
    setIsDownloading(certId);
    toast({
      title: "Generating PDF",
      description: "Processing A4 high-fidelity export..."
    });

    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: html2canvas } = await import('html2canvas');

      const element = document.getElementById(`cert-render-${certId}`);
      if (!element) throw new Error("Certificate element not found");

      element.style.display = 'block';
      element.style.position = 'fixed';
      element.style.left = '-9999px';
      element.style.top = '0';

      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        backgroundColor: '#ffffff'
      });

      element.style.display = 'none';

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Certificate-${certId}.pdf`);

      toast({ title: "Download Complete", description: "Your certificate has been saved." });
    } catch (error) {
      toast({ title: "Export Failed", description: "Could not generate PDF.", variant: "destructive" });
    } finally {
      setIsDownloading(null);
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-headline font-bold">My Achievements</h1>
          <p className="text-muted-foreground">Professional certifications earned through verified learning tracks.</p>
        </div>
        <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-2xl border border-primary/20">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-sm font-bold text-primary">{earnedCertificates.length} Certified Tracks</span>
        </div>
      </div>

      <div className="flex sm:grid sm:grid-cols-1 xl:grid-cols-2 gap-8 overflow-x-auto sm:overflow-x-visible pb-12 sm:pb-0 scrollbar-hide snap-x snap-mandatory">
        {earnedCertificates.map((cert) => (
          <Card key={cert.id} className="min-w-[85vw] sm:min-w-0 snap-center border-none shadow-xl rounded-3xl overflow-hidden bg-white group flex flex-col">
            <div className="relative aspect-[1.414/1] bg-slate-50 p-6 sm:p-12 flex flex-col items-center justify-center border-b">
              <div className="absolute inset-0 border-[10px] sm:border-[20px] border-primary/5 pointer-events-none" />
              <div className="text-center space-y-4 scale-75 sm:scale-100">
                <Award className="h-10 w-10 sm:h-16 sm:w-16 text-primary mx-auto mb-2" />
                <h2 className="text-[10px] uppercase tracking-[0.3em] font-bold text-muted-foreground">Certificate of Completion</h2>
                <h3 className="text-2xl sm:text-3xl font-headline font-bold text-foreground">{cert.studentName}</h3>
                <p className="text-xs text-muted-foreground">for completing</p>
                <h4 className="text-xl sm:text-2xl font-headline font-bold text-primary max-w-sm">{cert.title}</h4>
              </div>
            </div>
            
            <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6 mt-auto">
              <div className="space-y-1 text-center sm:text-left">
                <Badge className="bg-primary/10 text-primary border-none text-[10px] font-bold uppercase">ID: {cert.id}</Badge>
                <p className="text-xs text-muted-foreground font-medium mt-1">Awarded on {cert.date}</p>
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                <Button 
                  variant="outline" 
                  className="flex-1 sm:flex-none rounded-xl gap-2 font-bold h-11" 
                  disabled={isDownloading === cert.id}
                  onClick={() => handleDownload(cert.id)}
                >
                  {isDownloading === cert.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  PDF
                </Button>
                <Button className="flex-1 sm:flex-none rounded-xl gap-2 font-bold h-11">
                  <Share2 className="h-4 w-4" /> Share
                </Button>
              </div>
            </CardContent>

            {/* HIDDEN OFF-SCREEN RENDERER */}
            <div id={`cert-render-${cert.id}`} className="hidden" style={{ width: '297mm', height: '210mm', backgroundColor: 'white' }}>
              <div className="w-full h-full p-16 border-[20px] border-double border-primary/10 relative">
                <div className="flex flex-col items-center justify-center text-center h-full space-y-12">
                  <div className="h-32 w-32 rounded-full bg-primary/5 flex items-center justify-center text-primary border-4 border-primary/20">
                    <Award className="h-24 w-24" />
                  </div>
                  <div className="space-y-4">
                    <h2 className="text-2xl uppercase tracking-[0.4em] font-bold text-slate-400">Certificate of Completion</h2>
                    <p className="text-slate-500 text-xl">This is to certify that</p>
                  </div>
                  <h1 className="text-7xl font-headline font-bold text-slate-900 border-b-4 border-primary/20 pb-4 px-16">{cert.studentName}</h1>
                  <div className="space-y-6">
                    <p className="text-slate-500 text-2xl italic">has successfully demonstrated professional competency in</p>
                    <h2 className="text-5xl font-headline font-bold text-primary">{cert.title}</h2>
                  </div>
                  <div className="grid grid-cols-3 w-full gap-16 pt-20">
                    <div className="text-center space-y-2">
                      <p className="text-xs uppercase font-bold text-slate-400 tracking-widest">Date Awarded</p>
                      <p className="text-xl font-bold text-slate-800">{cert.date}</p>
                      <div className="w-full h-px bg-slate-200 mt-2" />
                    </div>
                    <div className="flex flex-col items-center justify-center">
                      <ShieldCheck className="h-16 w-16 text-primary/20" />
                      <p className="text-[10px] font-mono text-slate-300 mt-4">VERIFIED: {cert.id}</p>
                    </div>
                    <div className="text-center space-y-2">
                      <p className="text-xs uppercase font-bold text-slate-400 tracking-widest">Instructor Signature</p>
                      <p className="text-xl font-serif italic text-slate-800">{cert.instructor}</p>
                      <div className="w-full h-px bg-slate-200 mt-2" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {earnedCertificates.length === 0 && (
        <Card className="border-none shadow-sm rounded-3xl p-12 text-center bg-white">
          <Award className="h-16 w-16 text-muted-foreground/20 mx-auto mb-6" />
          <h3 className="text-2xl font-headline font-bold mb-2">No Certificates Yet</h3>
          <p className="text-muted-foreground mb-8">Complete a course track to unlock your professional credentials.</p>
          <Button asChild className="rounded-2xl h-12 px-8 font-bold">
            <Link href="/catalog">View Catalog</Link>
          </Button>
        </Card>
      )}
    </div>
  )
}
