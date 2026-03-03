
"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ArrowLeft, ArrowRight, ClipboardCheck, Star, Loader2 } from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"

export default function CourseEvaluation() {
  const params = useParams()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      toast({
        title: "Evaluation Submitted",
        description: "Thank you for your feedback! You are now eligible for the final exam.",
      })
      router.push(`/exam/${params.id}`)
    }, 1500)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 p-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild className="rounded-full">
          <Link href="/dashboard"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl lg:text-3xl font-headline font-bold">Course Evaluation</h1>
          <p className="text-xs lg:text-sm text-muted-foreground">Help us improve the learning experience.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="border-none shadow-xl rounded-3xl overflow-hidden">
          <CardHeader className="bg-primary/5 p-6 lg:p-8 border-b">
            <div className="h-12 w-12 lg:h-16 lg:w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <ClipboardCheck className="h-6 w-6 lg:h-8 lg:w-8 text-primary" />
            </div>
            <CardTitle className="text-xl lg:text-2xl font-headline text-center">Quality Assessment</CardTitle>
            <CardDescription className="text-center">Rate your experience before the final exam.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 lg:p-10 space-y-8">
            <div className="space-y-6">
              <div className="space-y-4">
                <Label className="text-base font-bold">How would you rate the course content clarity?</Label>
                <RadioGroup defaultValue="4" className="flex justify-between max-w-sm mx-auto">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <div key={val} className="flex flex-col items-center gap-2">
                      <RadioGroupItem value={val.toString()} id={`clarity-${val}`} />
                      <Label htmlFor={`clarity-${val}`} className="text-xs font-bold">{val}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div className="space-y-4">
                <Label className="text-base font-bold">Was the interactive sandbox helpful?</Label>
                <RadioGroup defaultValue="yes" className="flex gap-8">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="helpful-yes" />
                    <Label htmlFor="helpful-yes">Yes, very</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="helpful-no" />
                    <Label htmlFor="helpful-no">Could be better</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-4">
                <Label className="text-base font-bold">What could we improve?</Label>
                <Textarea 
                  placeholder="Share your thoughts..." 
                  className="rounded-2xl min-h-[120px] bg-background/50 focus:bg-white"
                  required
                />
              </div>
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full h-12 lg:h-14 rounded-2xl text-base lg:text-lg font-bold gap-2 shadow-lg shadow-primary/20">
              {isSubmitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>Complete Evaluation & Proceed <ArrowRight className="h-5 w-5" /></>
              )}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
