"use client"

import { useState } from "react"
import { CheckCircle2, AlertCircle, Info, ChevronRight, ChevronDown } from "lucide-react"

export function ATSTips() {
  const [isOpen, setIsOpen] = useState(false)
  
  return (
    <div className="mb-8 border border-primary/15 rounded-lg overflow-hidden backdrop-blur-md bg-background/40 shadow-lg transition-all duration-300 hover:border-primary/30">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left group transition-colors hover:bg-primary/5"
      >
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
            <Info className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-medium text-lg">ATS Resume Tips</h3>
            <p className="text-sm text-muted-foreground">Expert advice to maximize your resume's ATS compatibility</p>
          </div>
        </div>
        <div className="h-8 w-8 rounded-full flex items-center justify-center bg-background/50 border border-primary/10 transition-transform duration-300 group-hover:bg-primary/5 group-hover:border-primary/20">
          {isOpen ? (
            <ChevronDown className="h-5 w-5 text-primary" />
          ) : (
            <ChevronRight className="h-5 w-5 text-primary" />
          )}
        </div>
      </button>
      
      {isOpen && (
        <div className="p-5 space-y-6 text-sm border-t border-primary/10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="border border-muted p-4 rounded-lg bg-background/50 hover:border-primary/15 hover:bg-background/60 transition-all group">
              <div className="flex items-start gap-3">
                <div className="mt-1 p-1.5 rounded-full bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                </div>
                <div>
                  <h4 className="font-semibold mb-1.5 text-base">Use Simple Formatting</h4>
                  <p className="text-muted-foreground leading-relaxed">Avoid tables, headers, footers, and complex formatting that might confuse ATS systems.</p>
                </div>
              </div>
            </div>
            
            <div className="border border-muted p-4 rounded-lg bg-background/50 hover:border-primary/15 hover:bg-background/60 transition-all group">
              <div className="flex items-start gap-3">
                <div className="mt-1 p-1.5 rounded-full bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                </div>
                <div>
                  <h4 className="font-semibold mb-1.5 text-base">Include Relevant Keywords</h4>
                  <p className="text-muted-foreground leading-relaxed">Match your resume with keywords from the job description to increase your ATS score.</p>
                </div>
              </div>
            </div>
            
            <div className="border border-muted p-4 rounded-lg bg-background/50 hover:border-primary/15 hover:bg-background/60 transition-all group">
              <div className="flex items-start gap-3">
                <div className="mt-1 p-1.5 rounded-full bg-amber-500/10 group-hover:bg-amber-500/20 transition-colors">
                  <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
                </div>
                <div>
                  <h4 className="font-semibold mb-1.5 text-base">Avoid Images & Graphics</h4>
                  <p className="text-muted-foreground leading-relaxed">Most ATS systems cannot read images. Stick to text-based content only.</p>
                </div>
              </div>
            </div>
            
            <div className="border border-muted p-4 rounded-lg bg-background/50 hover:border-primary/15 hover:bg-background/60 transition-all group">
              <div className="flex items-start gap-3">
                <div className="mt-1 p-1.5 rounded-full bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                </div>
                <div>
                  <h4 className="font-semibold mb-1.5 text-base">Use Standard Section Headings</h4>
                  <p className="text-muted-foreground leading-relaxed">Use common section titles like "Work Experience" instead of creative alternatives.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-5 pt-5 border-t border-muted">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Our ATS-friendly resume builder automatically applies all these best practices.</p>
              <div className="bg-primary/10 text-primary text-xs font-medium px-3 py-1 rounded-full">
                ZENTOR™ ATS TECHNOLOGY
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
