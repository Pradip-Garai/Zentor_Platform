import { ResumeForm } from "@/components/resume-form"
import { ResumePageBackground } from "./components/resume-page-background"
import { ATSTips } from "./components/ats-tips"

export default function Home() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* Background Elements */}
      <div className="fixed inset-0 -z-10">
        <ResumePageBackground />
      </div>
      <div className="absolute top-10 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute top-40 right-20 w-80 h-80 bg-secondary/5 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDelay: '1s', animationDuration: '7s' }}></div>
      <div className="absolute bottom-40 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDelay: '2s', animationDuration: '8s' }}></div>

      
      <div className="container mx-auto px-4 md:px-8 py-16 md:py-20">
        {/* Hero Section */}
        <div className="space-y-6 text-center max-w-4xl mx-auto mb-12 relative z-10">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-2">
            <span className="relative flex h-2 w-2 mr-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            ATS-OPTIMIZED TECHNOLOGY
          </div>
          
          <h1 className="text-5xl w-full md:text-6xl lg:text-6xl font-bold text-primary tracking-tight">
            <span className="bg-clip-text text-transparent bg-primary">
              ATS-Friendly Resume Builder
            </span>
          </h1>
          
          <p className="text-md md:text-lg text-muted-foreground mx-auto max-w-3xl">
            Create a professional resume optimized for Applicant Tracking Systems. Our intelligent builder 
            ensures your resume gets past the ATS and into the hands of real recruiters.
          </p>
        </div>
        
        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-12">
          <div className="backdrop-blur-sm bg-background/30 rounded-xl border border-primary/10 p-6 flex flex-col items-center text-center">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-bold text-lg mb-2">ATS-Optimized</h3>
            <p className="text-muted-foreground">Built to pass through Applicant Tracking Systems with higher success rates</p>
          </div>
          
          <div className="backdrop-blur-sm bg-background/30 rounded-xl border border-primary/10 p-6 flex flex-col items-center text-center">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="font-bold text-lg mb-2">Professional Templates</h3>
            <p className="text-muted-foreground">Clean, modern designs that highlight your skills and experience</p>
          </div>
          
          <div className="backdrop-blur-sm bg-background/30 rounded-xl border border-primary/10 p-6 flex flex-col items-center text-center">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <h3 className="font-bold text-lg mb-2">Instant PDF Export</h3>
            <p className="text-muted-foreground">Download your finished resume as a professionally formatted PDF document</p>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="max-w-6xl mx-auto z-10">
          <ATSTips />
          
          <main className="relative backdrop-blur-md bg-background/40 rounded-xl border border-primary/15 shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 rounded-xl -z-10"></div>
            <div className="p-6 md:p-8">
              <ResumeForm />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
