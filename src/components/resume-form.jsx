"use client"

import { useState } from "react"
import { PlusCircle, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ResumePreview } from "@/components/resume-preview"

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

export function ResumeForm() {
  const [activeTab, setActiveTab] = useState("preview")
  const [formData, setFormData] = useState({
    personalInfo: {
      name: "your name",
      email: "name@example.com",
      phone: "phone number",
      location: "location",
      linkedin: "linkedin.com/in/yourname",
    },
    summary: "Results-driven software developer with 5+ years of experience building web applications using React, Node.js, and cloud technologies. Passionate about creating clean, efficient code and delivering exceptional user experiences.",
    workExperience: [
      {
        id: "exp-1",
        company: "Tech Innovators Inc.",
        position: "Senior Software Developer",
        startDate: "Jan 2020",
        endDate: "Present",
        description: "Lead developer for customer-facing web applications",
        achievements: "• Improved application performance by 40%\n• Led team of 5 developers\n• Implemented CI/CD pipeline reducing deployment time by 60%\n• Reduced bug reports by 35% through automated testing",
      },
      {
        id: "exp-2",
        company: "Digital Solutions LLC",
        position: "Frontend Developer",
        startDate: "Mar 2018",
        endDate: "Dec 2019",
        description: "Developed responsive web interfaces for enterprise clients",
        achievements: "• Created component library used across 12 projects\n• Implemented responsive design patterns\n• Collaborated with UX team to improve user satisfaction by 25%",
      },
    ],
    education: [
      {
        id: "edu-1",
        institution: "University of Technology",
        degree: "Bachelor of Science",
        field: "Computer Science",
        graduationDate: "2018",
        description: "Focus on software engineering and data structures. Dean's List all semesters.",
      },
    ],
    skills: "JavaScript, React, Node.js, TypeScript, HTML, CSS, Git, AWS, Docker, Jest, Agile, REST APIs",
  })

  const handlePersonalInfoChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      personalInfo: {
        ...formData.personalInfo,
        [name]: value,
      },
    })
  }

  const handleSummaryChange = (e) => {
    setFormData({
      ...formData,
      summary: e.target.value,
    })
  }

  const handleWorkExperienceChange = (id, field, value) => {
    setFormData({
      ...formData,
      workExperience: formData.workExperience.map((exp) => (exp.id === id ? { ...exp, [field]: value } : exp)),
    })
  }

  const handleEducationChange = (id, field, value) => {
    setFormData({
      ...formData,
      education: formData.education.map((edu) => (edu.id === id ? { ...edu, [field]: value } : edu)),
    })
  }

  const handleSkillsChange = (e) => {
    setFormData({
      ...formData,
      skills: e.target.value,
    })
  }

  const addWorkExperience = () => {
    const newId = `exp-${formData.workExperience.length + 1}`
    setFormData({
      ...formData,
      workExperience: [
        ...formData.workExperience,
        {
          id: newId,
          company: "",
          position: "",
          startDate: "",
          endDate: "",
          description: "",
          achievements: "",
        },
      ],
    })
  }

  const removeWorkExperience = (id) => {
    if (formData.workExperience.length > 1) {
      setFormData({
        ...formData,
        workExperience: formData.workExperience.filter((exp) => exp.id !== id),
      })
    }
  }

  const addEducation = () => {
    const newId = `edu-${formData.education.length + 1}`
    setFormData({
      ...formData,
      education: [
        ...formData.education,
        {
          id: newId,
          institution: "",
          degree: "",
          field: "",
          graduationDate: "",
          description: "",
        },
      ],
    })
  }

  const removeEducation = (id) => {
    if (formData.education.length > 1) {
      setFormData({
        ...formData,
        education: formData.education.filter((edu) => edu.id !== id),
      })
    }
  }

  const generateResume = () => {
    setActiveTab("preview")
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="form" className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit Resume
          </TabsTrigger>
          <TabsTrigger value="preview" className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Preview Resume
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="form">
          <div className="space-y-8">
            {/* Personal Information */}
            <Card className="border border-primary/10 shadow-md">
              <CardContent className="pt-6">
                <h2 className="text-xl font-semibold mb-4 text-primary">Personal Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.personalInfo.name}
                      onChange={handlePersonalInfoChange}
                      placeholder="Your Name"
                      className="bg-background/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.personalInfo.email}
                      onChange={handlePersonalInfoChange}
                      placeholder="name@example.com"
                      className="bg-background/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.personalInfo.phone}
                      onChange={handlePersonalInfoChange}
                      placeholder="+1 (555) 123-4567"
                      className="bg-background/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      name="location"
                      value={formData.personalInfo.location}
                      onChange={handlePersonalInfoChange}
                      placeholder="New York, NY"
                      className="bg-background/50"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="linkedin">LinkedIn Profile URL</Label>
                    <Input
                      id="linkedin"
                      name="linkedin"
                      value={formData.personalInfo.linkedin}
                      onChange={handlePersonalInfoChange}
                      placeholder="linkedin.com/in/yourname"
                      className="bg-background/50"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Professional Summary */}
            <Card className="border border-primary/10 shadow-md">
              <CardContent className="pt-6">
                <h2 className="text-xl font-semibold mb-4 text-primary">Professional Summary</h2>
                <div className="space-y-2">
                  <Label htmlFor="summary">Brief Professional Summary</Label>
                  <Textarea
                    id="summary"
                    value={formData.summary}
                    onChange={handleSummaryChange}
                    placeholder="Experienced software engineer with a passion for creating scalable, user-friendly applications..."
                    className="min-h-[120px] bg-background/50"
                  />
                  <p className="text-sm text-muted-foreground">
                    Tip: Include keywords from the job description to improve ATS matching (3-5 sentences recommended).
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Work Experience */}
            <Card className="border border-primary/10 shadow-md">
              <CardContent className="pt-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-primary">Work Experience</h2>
                  <Button onClick={addWorkExperience} variant="outline" className="flex items-center gap-1">
                    <PlusCircle className="h-4 w-4" />
                    Add Experience
                  </Button>
                </div>

                {formData.workExperience.map((experience, index) => (
                  <div key={experience.id} className="mb-6 p-4 border rounded-lg bg-muted/30">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-medium text-lg">Position {index + 1}</h3>
                      {formData.workExperience.length > 1 && (
                        <Button
                          onClick={() => removeWorkExperience(experience.id)}
                          size="icon"
                          variant="ghost"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor={`company-${experience.id}`}>Company Name</Label>
                        <Input
                          id={`company-${experience.id}`}
                          value={experience.company}
                          onChange={(e) => handleWorkExperienceChange(experience.id, "company", e.target.value)}
                          placeholder="Company Name"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`position-${experience.id}`}>Position Title</Label>
                        <Input
                          id={`position-${experience.id}`}
                          value={experience.position}
                          onChange={(e) => handleWorkExperienceChange(experience.id, "position", e.target.value)}
                          placeholder="Position Title"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`startDate-${experience.id}`}>Start Date</Label>
                        <Input
                          id={`startDate-${experience.id}`}
                          value={experience.startDate}
                          onChange={(e) => handleWorkExperienceChange(experience.id, "startDate", e.target.value)}
                          placeholder="Jan 2020"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`endDate-${experience.id}`}>End Date</Label>
                        <Input
                          id={`endDate-${experience.id}`}
                          value={experience.endDate}
                          onChange={(e) => handleWorkExperienceChange(experience.id, "endDate", e.target.value)}
                          placeholder="Present or Dec 2023"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor={`description-${experience.id}`}>Job Description</Label>
                        <Textarea
                          id={`description-${experience.id}`}
                          value={experience.description}
                          onChange={(e) => handleWorkExperienceChange(experience.id, "description", e.target.value)}
                          placeholder="Brief description of your role and responsibilities"
                          className="min-h-[80px] bg-background/50"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor={`achievements-${experience.id}`}>Key Achievements</Label>
                        <Textarea
                          id={`achievements-${experience.id}`}
                          value={experience.achievements}
                          onChange={(e) => handleWorkExperienceChange(experience.id, "achievements", e.target.value)}
                          placeholder="• Increased revenue by 25% through optimization of sales funnel
• Led a team of 5 developers to launch a new product
• Reduced customer churn by 15% by implementing improved onboarding"
                          className="min-h-[120px] bg-background/50"
                        />
                        <p className="text-sm text-muted-foreground mt-1">List achievements with bullet points (•) or new lines</p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Education */}
            <Card className="border border-primary/10 shadow-md">
              <CardContent className="pt-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-primary">Education</h2>
                  <Button onClick={addEducation} variant="outline" className="flex items-center gap-1">
                    <PlusCircle className="h-4 w-4" />
                    Add Education
                  </Button>
                </div>

                {formData.education.map((education, index) => (
                  <div key={education.id} className="mb-6 p-4 border rounded-lg bg-muted/30">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-medium text-lg">Education {index + 1}</h3>
                      {formData.education.length > 1 && (
                        <Button
                          onClick={() => removeEducation(education.id)}
                          size="icon"
                          variant="ghost"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor={`institution-${education.id}`}>Institution</Label>
                        <Input
                          id={`institution-${education.id}`}
                          value={education.institution}
                          onChange={(e) => handleEducationChange(education.id, "institution", e.target.value)}
                          placeholder="University Name"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`degree-${education.id}`}>Degree</Label>
                        <Input
                          id={`degree-${education.id}`}
                          value={education.degree}
                          onChange={(e) => handleEducationChange(education.id, "degree", e.target.value)}
                          placeholder="Bachelor of Science"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`field-${education.id}`}>Field of Study</Label>
                        <Input
                          id={`field-${education.id}`}
                          value={education.field}
                          onChange={(e) => handleEducationChange(education.id, "field", e.target.value)}
                          placeholder="Computer Science"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`graduationDate-${education.id}`}>Graduation Date</Label>
                        <Input
                          id={`graduationDate-${education.id}`}
                          value={education.graduationDate}
                          onChange={(e) => handleEducationChange(education.id, "graduationDate", e.target.value)}
                          placeholder="May 2023"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor={`edu-description-${education.id}`}>Additional Information (Optional)</Label>
                        <Textarea
                          id={`edu-description-${education.id}`}
                          value={education.description}
                          onChange={(e) => handleEducationChange(education.id, "description", e.target.value)}
                          placeholder="GPA, relevant coursework, honors, etc."
                          className="min-h-[80px] bg-background/50"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Skills */}
            <Card className="border border-primary/10 shadow-md">
              <CardContent className="pt-6">
                <h2 className="text-xl font-semibold mb-4 text-primary">Skills</h2>
                <div className="space-y-2">
                  <Label htmlFor="skills">Key Skills</Label>
                  <Textarea
                    id="skills"
                    value={formData.skills}
                    onChange={handleSkillsChange}
                    placeholder="JavaScript, React, Node.js, UI/UX Design, Project Management"
                    className="min-h-[100px] bg-background/50"
                  />
                  <p className="text-sm text-muted-foreground mt-1">Separate skills with commas or new lines
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center mt-8">
              <Button onClick={generateResume} size="lg" className="px-8 py-6 text-lg font-semibold">
                Generate Resume
              </Button>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="preview">
          <ResumePreview formData={formData} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
