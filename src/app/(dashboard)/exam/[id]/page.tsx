
"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { AlertCircle, ShieldCheck, Trophy, ArrowRight, Loader2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export default function FinalExam() {
  const [step, setStep] = React.useState<'registration' | 'testing' | 'results'>('registration')
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handleRegister = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      setStep('testing')
      setIsSubmitting(false)
      toast({ title: "Registration Confirmed", description: "Your final exam is now ready." })
    }, 1500)
  }

  const handleFinishExam = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      setStep('results')
      setIsSubmitting(false)
      toast({ title: "Exam Completed", description: "Calculating your final score..." })
    }, 2000)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-headline font-bold">Certification Exam</h1>
        <p className="text-muted-foreground">Demonstrate your mastery of TechCharity platform tools.</p>
      </div>

      {step === 'registration' && (
        <Card className="border-none shadow-xl rounded-3xl overflow-hidden">
          <CardHeader className="bg-primary/5 p-8 text-center border-b">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-headline">Register for Final Assessment</CardTitle>
            <CardDescription>Verify your identity to start the timed exam.</CardDescription>
          </CardHeader>
          <CardContent className="p-10 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="p-4 rounded-2xl bg-background border flex gap-3">
                <AlertCircle className="h-5 w-5 text-primary shrink-0" />
                <p>This is a 60-minute proctored session. Ensure you have a stable connection.</p>
              </div>
              <div className="p-4 rounded-2xl bg-background border flex gap-3">
                <Trophy className="h-5 w-5 text-primary shrink-0" />
                <p>A score of 80% or higher is required to earn your Professional Certificate.</p>
              </div>
            </div>
            <Button onClick={handleRegister} disabled={isSubmitting} className="w-full h-14 rounded-2xl text-lg font-bold gap-2">
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Confirm Registration & Start"}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 'testing' && (
        <Card className="border-none shadow-xl rounded-3xl overflow-hidden">
          <div className="p-6 border-b bg-background/50 flex items-center justify-between">
            <span className="font-bold text-sm uppercase tracking-widest text-muted-foreground">Section 1: Architecture</span>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-primary">Time Remaining: 58:24</span>
              <Progress value={10} className="w-32 h-2" />
            </div>
          </div>
          <CardContent className="p-10 space-y-8">
            <div className="space-y-6">
              <h3 className="text-2xl font-headline font-bold">1. How does revalidatePath affect client cache?</h3>
              <div className="space-y-4">
                {[
                  "It clears the browser local storage entirely.",
                  "It purges the Next.js Data Cache for a specific route on the server.",
                  "It resets all React state in the current viewport.",
                  "It forces a full page reload via window.location.reload()."
                ].map((opt, i) => (
                  <div key={i} className="p-4 rounded-2xl border hover:border-primary hover:bg-primary/5 transition-all cursor-pointer flex gap-4 items-center">
                    <div className="h-6 w-6 rounded-full border border-primary/20 flex items-center justify-center text-xs font-bold">{String.fromCharCode(65 + i)}</div>
                    <span className="font-medium">{opt}</span>
                  </div>
                ))}
              </div>
            </div>
            <Button onClick={handleFinishExam} disabled={isSubmitting} className="w-full h-14 rounded-2xl text-lg font-bold">
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Submit Assessment"}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 'results' && (
        <Card className="border-none shadow-xl rounded-3xl overflow-hidden text-center">
          <CardHeader className="bg-primary/5 p-12">
            <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Trophy className="h-12 w-12 text-primary animate-pulse" />
            </div>
            <CardTitle className="text-4xl font-headline">Congratulations!</CardTitle>
            <p className="text-xl text-muted-foreground mt-2">You passed with a score of 94%</p>
          </CardHeader>
          <CardContent className="p-10 space-y-6">
            <p className="text-muted-foreground max-w-md mx-auto">Your official certificate is now being generated. You can view and download it from your profile dashboard.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild className="h-14 px-10 rounded-2xl font-bold gap-2">
                <Link href="/certificates">View My Certificates <ArrowRight className="h-5 w-5" /></Link>
              </Button>
              <Button variant="outline" asChild className="h-14 px-10 rounded-2xl font-bold">
                <Link href="/dashboard">Return to Dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
