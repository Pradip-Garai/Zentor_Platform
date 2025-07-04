"use client"

import { useState, useRef } from "react"
import { Download, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { jsPDF } from "jspdf"
import html2canvas from "html2canvas"

/**
 * @typedef {Object} WorkExperience
 * @property {string} id
 * @property {string} company
 * @property {string} position
 * @property {string} startDate
 * @property {string} endDate
 * @property {string} description
 * @property {string} achievements
 */

/**
 * @typedef {Object} Education
 * @property {string} id
 * @property {string} institution
 * @property {string} degree
 * @property {string} field
 * @property {string} graduationDate
 * @property {string} description
 */

/**
 * @typedef {Object} FormData
 * @property {Object} personalInfo
 * @property {string} personalInfo.name
 * @property {string} personalInfo.email
 * @property {string} personalInfo.phone
 * @property {string} personalInfo.location
 * @property {string} personalInfo.linkedin
 * @property {string} summary
 * @property {WorkExperience[]} workExperience
 * @property {Education[]} education
 * @property {string} skills
 */

/**
 * @param {Object} props
 * @param {FormData} props.formData
 */
export function ResumePreview({ formData }) {
  const [activeView, setActiveView] = useState("preview")
  const resumeRef = useRef(null)

  const formatAchievements = (achievements) => {
    if (!achievements) return []

    // Split by new line or bullet points
    return achievements
      .split(/\n|•/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .map((item) => (item.startsWith("•") ? item : `• ${item}`))
  }

  const formatSkills = (skills) => {
    if (!skills) return []

    // Split by commas, new lines, or bullet points
    return skills
      .split(/,|\n|•/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
  }

  const printResume = () => {
    const printWindow = window.open("", "_blank")
    if (printWindow && resumeRef.current) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${formData.personalInfo.name || 'My'} - Resume</title>
            <style>
              body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 800px;
                margin: 0 auto;
                padding: 20px;
              }
              h1, h2, h3 {
                color: #111;
                margin-top: 20px;
                margin-bottom: 10px;
              }
              h1 {
                font-size: 24px;
                text-align: center;
                margin-bottom: 5px;
              }
              .contact-info {
                text-align: center;
                margin-bottom: 20px;
                font-size: 14px;
              }
              .section {
                margin-bottom: 20px;
              }
              .section-title {
                font-size: 18px;
                border-bottom: 1px solid #ddd;
                padding-bottom: 5px;
                margin-bottom: 10px;
              }
              .job-title, .education-title {
                font-weight: bold;
                margin-bottom: 0;
              }
              .job-company, .education-institution {
                font-weight: bold;
              }
              .job-date, .education-date {
                float: right;
              }
              .job-description, .education-description {
                margin-top: 5px;
              }
              ul {
                margin-top: 5px;
                padding-left: 20px;
              }
              .skills-list {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
              }
              .skill-item {
                background-color: #f5f5f5;
                padding: 3px 8px;
                border-radius: 3px;
                font-size: 14px;
              }
              @media print {
                body {
                  padding: 0;
                }
              }
            </style>
          </head>
          <body>
            ${resumeRef.current.innerHTML}
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.focus()
      printWindow.print()
    }
  }

  const downloadAsPDF = async () => {
    if (!resumeRef.current) return;
    
    try {
      // Show a loading state or notification
      const name = formData.personalInfo.name || 'My Resume';
      
      // Capture the content as an image using html2canvas
      const canvas = await html2canvas(resumeRef.current, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      // Create PDF with jsPDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 210; // A4 width in mm
      const imgHeight = canvas.height * imgWidth / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`${name.replace(/\s+/g, '_')}_ATS_Resume.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("There was an issue creating your PDF. Please try again.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70 relative group">
          Your ATS-Friendly Resume
          <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-primary to-primary/50 group-hover:w-full transition-all duration-300"></span>
        </h2>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={printResume} 
            className="flex items-center gap-2 hover:border-primary/50 hover:bg-primary/5 transition-all"
          >
            <Download className="h-4 w-4" />
            Download Resume
          </Button>
        </div>
      </div>
      
      <div className="bg-primary/5 border border-primary/10 rounded-lg p-3 mb-6 text-sm text-muted-foreground hover:bg-primary/10 hover:border-primary/20 transition-colors">
        <p className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-primary animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          This resume follows ATS best practices and has been optimized for easy parsing by Applicant Tracking Systems.
        </p>
      </div>

      <Tabs value={activeView} onValueChange={setActiveView} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="preview" className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Resume Preview
          </TabsTrigger>
          <TabsTrigger value="ats-tips" className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            ATS Optimization Tips
          </TabsTrigger>
        </TabsList>
        <TabsContent value="preview">
          <Card className="p-8 bg-white shadow-xl border border-primary/10 hover:shadow-2xl hover:border-primary/20 transition-all duration-300">
            <div ref={resumeRef} className="max-w-[800px] mx-auto">
              {/* Header */}
              <div className="text-center mb-6 text-black">
                <h1 className="text-3xl font-bold mb-2 text-black">{formData.personalInfo.name || "Your Name"}</h1>
                <div className="text-sm space-y-1">
                  {formData.personalInfo.email && <div className="text-black">{formData.personalInfo.email}</div>}
                  <div className="flex flex-wrap justify-center gap-4 text-black">
                    {formData.personalInfo.phone && <span>{formData.personalInfo.phone}</span>}
                    {formData.personalInfo.location && <span>{formData.personalInfo.location}</span>}
                    {formData.personalInfo.linkedin && <span>{formData.personalInfo.linkedin}</span>}
                  </div>
                </div>
              </div>

              {/* Summary */}
              {formData.summary && (
                <div className="mb-6">
                  <h2 className="text-lg font-semibold border-b border-black pb-1 mb-3 text-black">Professional Summary</h2>
                  <p className="leading-relaxed text-black">{formData.summary}</p>
                </div>
              )}

              {/* Work Experience */}
              {formData.workExperience.some((exp) => exp.company || exp.position) && (
                <div className="mb-6 text-black">
                  <h2 className="text-lg font-semibold border-b border-black pb-1 mb-3">Work Experience</h2>
                  {formData.workExperience.map((exp, index) => (
                    <div key={exp.id} className="mb-5 pb-3 border-b last:border-b-0 last:pb-0">
                      {(exp.company || exp.position) && (
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                          <div>
                            {exp.position && <div className="font-bold text-black">{exp.position}</div>}
                            {exp.company && <div className="font-medium">{exp.company}</div>}
                          </div>
                          {(exp.startDate || exp.endDate) && (
                            <div className="text-sm text-black italic">
                              {exp.startDate} {exp.startDate && exp.endDate && "–"} {exp.endDate}
                            </div>
                          )}
                        </div>
                      )}
                      {exp.description && <p className="mt-2 text-sm leading-relaxed text-black">{exp.description}</p>}
                      {exp.achievements && (
                        <ul className="mt-3 text-sm list-disc pl-5 space-y-2">
                          {formatAchievements(exp.achievements).map((achievement, i) => (
                            <li key={i} className="leading-relaxed">{achievement.replace(/^•\s*/, "")}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Education */}
              {formData.education.some((edu) => edu.institution || edu.degree) && (
                <div className="mb-6 text-black">
                  <h2 className="text-lg font-semibold border-b border-black pb-1 mb-3 text-black">Education</h2>
                  {formData.education.map((edu, index) => (
                    <div key={edu.id} className="mb-5 pb-3 border-b last:border-b-0 last:pb-0">
                      {(edu.institution || edu.degree || edu.field) && (
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                          <div>
                            {edu.degree && edu.field ? (
                              <div className="font-bold text-black">
                                {edu.degree} in {edu.field}
                              </div>
                            ) : (
                              <>
                                {edu.degree && <div className="font-bold text-black">{edu.degree}</div>}
                                {edu.field && <div className="font-bold text-black">{edu.field}</div>}
                              </>
                            )}
                            {edu.institution && <div className="font-medium">{edu.institution}</div>}
                          </div>
                          {edu.graduationDate && <div className="text-sm text-black italic">{edu.graduationDate}</div>}
                        </div>
                      )}
                      {edu.description && <p className="mt-2 text-sm leading-relaxed">{edu.description}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* Skills */}
              {formData.skills && (
                <div>
                  <h2 className="text-lg font-semibold border-b border-primary/20 pb-1 mb-3 text-black">Skills</h2>
                  <div className="flex flex-wrap gap-2">
                    {formatSkills(formData.skills).map((skill, index) => (
                      <span key={index} className="bg-card border border-primary/10 px-3 py-1.5 rounded-md text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>
        <TabsContent value="ats-tips">
          <Card className="p-6 border border-primary/10 shadow-lg hover:shadow-xl transition-all duration-300">
            <h3 className="text-xl font-semibold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">ATS Optimization Tips</h3>
            <div className="space-y-5">
              <div className="p-4 border border-muted rounded-lg bg-muted/20 hover:border-primary/20 hover:bg-primary/5 transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-primary">Keywords</h4>
                    <p className="text-muted-foreground mt-1">
                      Your resume includes keywords that match the job description. ATS systems scan for these keywords to
                      determine relevance.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 border border-muted rounded-lg bg-muted/20 hover:border-primary/20 hover:bg-primary/5 transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-primary">Formatting</h4>
                    <p className="text-muted-foreground mt-1">
                      This resume uses a clean, simple format that ATS systems can easily parse. Avoid tables,
                      headers/footers, and complex formatting that might confuse ATS.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 border border-muted rounded-lg bg-muted/20 hover:border-primary/20 hover:bg-primary/5 transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-primary">File Format</h4>
                    <p className="text-muted-foreground mt-1">
                      When downloading, save as a PDF or .docx file as these are most compatible with ATS systems.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 border border-muted rounded-lg bg-muted/20 hover:border-primary/20 hover:bg-primary/5 transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-primary">Quantifiable Achievements</h4>
                    <p className="text-muted-foreground mt-1">
                      Including metrics and numbers in your achievements helps both ATS and human reviewers understand your
                      impact.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 border border-muted rounded-lg bg-muted/20 hover:border-primary/20 hover:bg-primary/5 transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-primary">Job Title Alignment</h4>
                    <p className="text-muted-foreground mt-1">
                      When possible, match your job titles to those in the job description (if accurate to your experience).
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-primary/10">
              <div className="flex items-center justify-center">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-medium px-4 py-2 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  ZENTOR™ ATS OPTIMIZATION TECHNOLOGY
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
