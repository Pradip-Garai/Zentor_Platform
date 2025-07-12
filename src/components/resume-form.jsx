"use client";

import { useState } from "react";
import { PlusCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ResumePreview } from "@/components/resume-preview";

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
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {string} technologies
 * @property {string} link
 * @property {string} startDate
 * @property {string} endDate
 */

/**
 * @typedef {Object} Achievement
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string} date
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
 * @property {Project[]} projects
 * @property {Achievement[]} achievements
 * @property {string} skills
 */

export function ResumeForm() {
  const [activeTab, setActiveTab] = useState("form");
  const [formData, setFormData] = useState({
    personalInfo: {
      name: "",
      email: "",
      phone: "",
      location: "",
      linkedin: "",
    },
    summary: "",
    workExperience: [
      {
        id: "exp-1",
        company: "",
        position: "",
        startDate: "",
        endDate: "",
        description: "",
        achievements: "",
      },
    ],
    education: [
      {
        id: "edu-1",
        institution: "",
        degree: "",
        field: "",
        graduationDate: "",
        description: "",
      },
    ],
    projects: [
      {
        id: "proj-1",
        name: "",
        description: "",
        technologies: "",
        link: "",
        startDate: "",
        endDate: "",
      },
    ],
    achievements: [
      {
        id: "ach-1",
        title: "",
        description: "",
        date: "",
      },
    ],
    skills: "",
  });

  const handlePersonalInfoChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      personalInfo: {
        ...formData.personalInfo,
        [name]: value,
      },
    });
  };

  const handleSummaryChange = (e) => {
    setFormData({
      ...formData,
      summary: e.target.value,
    });
  };

  const handleWorkExperienceChange = (id, field, value) => {
    setFormData({
      ...formData,
      workExperience: formData.workExperience.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    });
  };

  const handleEducationChange = (id, field, value) => {
    setFormData({
      ...formData,
      education: formData.education.map((edu) =>
        edu.id === id ? { ...edu, [field]: value } : edu
      ),
    });
  };

  const handleSkillsChange = (e) => {
    setFormData({
      ...formData,
      skills: e.target.value,
    });
  };

  const addWorkExperience = () => {
    const newId = `exp-${formData.workExperience.length + 1}`;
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
    });
  };

  const removeWorkExperience = (id) => {
    if (formData.workExperience.length > 1) {
      setFormData({
        ...formData,
        workExperience: formData.workExperience.filter((exp) => exp.id !== id),
      });
    }
  };

  const addEducation = () => {
    const newId = `edu-${formData.education.length + 1}`;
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
    });
  };

  const removeEducation = (id) => {
    if (formData.education.length > 1) {
      setFormData({
        ...formData,
        education: formData.education.filter((edu) => edu.id !== id),
      });
    }
  };

  // Project handlers
  const handleProjectChange = (id, field, value) => {
    setFormData({
      ...formData,
      projects: formData.projects.map((project) =>
        project.id === id ? { ...project, [field]: value } : project
      ),
    });
  };

  const addProject = () => {
    const newId = `proj-${formData.projects.length + 1}`;
    setFormData({
      ...formData,
      projects: [
        ...formData.projects,
        {
          id: newId,
          name: "",
          description: "",
          technologies: "",
          link: "",
          startDate: "",
          endDate: "",
        },
      ],
    });
  };

  const removeProject = (id) => {
    if (formData.projects.length > 1) {
      setFormData({
        ...formData,
        projects: formData.projects.filter((project) => project.id !== id),
      });
    }
  };

  // Achievement handlers
  const handleAchievementChange = (id, field, value) => {
    setFormData({
      ...formData,
      achievements: formData.achievements.map((achievement) =>
        achievement.id === id ? { ...achievement, [field]: value } : achievement
      ),
    });
  };

  const addAchievement = () => {
    const newId = `ach-${formData.achievements.length + 1}`;
    setFormData({
      ...formData,
      achievements: [
        ...formData.achievements,
        {
          id: newId,
          title: "",
          description: "",
          date: "",
        },
      ],
    });
  };

  const removeAchievement = (id) => {
    if (formData.achievements.length > 1) {
      setFormData({
        ...formData,
        achievements: formData.achievements.filter(
          (achievement) => achievement.id !== id
        ),
      });
    }
  };

  const generateResume = () => {
    setActiveTab("preview");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="form" className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Edit Resume
          </TabsTrigger>
          <TabsTrigger value="preview" className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            Preview Resume
          </TabsTrigger>
        </TabsList>

        <TabsContent value="form">
          <div className="space-y-8">
            {/* Personal Information */}
            <Card className="border border-primary/10 shadow-md">
              <CardContent className="pt-6">
                <h2 className="text-xl font-semibold mb-4 text-primary">
                  Personal Information
                </h2>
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
                      placeholder="+91 xxxxxxxxxx"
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
                      placeholder="India, Kolkata"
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
                <h2 className="text-xl font-semibold mb-4 text-primary">
                  Professional Summary
                </h2>
                <div className="space-y-2">
                  <Label htmlFor="summary">Brief Professional Summary</Label>
                  <Textarea
                    id="summary"
                    value={formData.summary}
                    onChange={handleSummaryChange}
                    placeholder="Example: Results-driven software developer with 5+ years of experience building web applications using React, Node.js, and cloud technologies. Passionate about creating clean, efficient code and delivering exceptional user experiences."
                    className="min-h-[120px] bg-background/50"
                  />
                  <p className="text-sm text-muted-foreground">
                    Tip: Include keywords from the job description to improve
                    ATS matching (3-5 sentences recommended).
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Work Experience */}
            <Card className="border border-primary/10 shadow-md">
              <CardContent className="pt-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-primary">
                    Work Experience
                  </h2>
                  <Button
                    onClick={addWorkExperience}
                    variant="outline"
                    className="flex items-center gap-1"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Add Experience
                  </Button>
                </div>

                {formData.workExperience.map((experience, index) => (
                  <div
                    key={experience.id}
                    className="mb-6 p-4 border rounded-lg bg-muted/30"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-medium text-lg">
                        Position {index + 1}
                      </h3>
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
                        <Label htmlFor={`company-${experience.id}`}>
                          Company Name
                        </Label>
                        <Input
                          id={`company-${experience.id}`}
                          value={experience.company}
                          onChange={(e) =>
                            handleWorkExperienceChange(
                              experience.id,
                              "company",
                              e.target.value
                            )
                          }
                          placeholder="Company Name"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`position-${experience.id}`}>
                          Position Title
                        </Label>
                        <Input
                          id={`position-${experience.id}`}
                          value={experience.position}
                          onChange={(e) =>
                            handleWorkExperienceChange(
                              experience.id,
                              "position",
                              e.target.value
                            )
                          }
                          placeholder="Position Title"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`startDate-${experience.id}`}>
                          Start Date
                        </Label>
                        <Input
                          id={`startDate-${experience.id}`}
                          value={experience.startDate}
                          onChange={(e) =>
                            handleWorkExperienceChange(
                              experience.id,
                              "startDate",
                              e.target.value
                            )
                          }
                          placeholder="Jan 2020"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`endDate-${experience.id}`}>
                          End Date
                        </Label>
                        <Input
                          id={`endDate-${experience.id}`}
                          value={experience.endDate}
                          onChange={(e) =>
                            handleWorkExperienceChange(
                              experience.id,
                              "endDate",
                              e.target.value
                            )
                          }
                          placeholder="Present or Dec 2023"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor={`description-${experience.id}`}>
                          Job Description
                        </Label>
                        <Textarea
                          id={`description-${experience.id}`}
                          value={experience.description}
                          onChange={(e) =>
                            handleWorkExperienceChange(
                              experience.id,
                              "description",
                              e.target.value
                            )
                          }
                          placeholder="Example: Lead developer for customer-facing web applications, responsible for architecture design and team coordination"
                          className="min-h-[80px] bg-background/50"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor={`achievements-${experience.id}`}>
                          Key Achievements
                        </Label>
                        <Textarea
                          id={`achievements-${experience.id}`}
                          value={experience.achievements}
                          onChange={(e) =>
                            handleWorkExperienceChange(
                              experience.id,
                              "achievements",
                              e.target.value
                            )
                          }
                          placeholder="• Increased revenue by 25% through optimization of sales funnel
• Led a team of 5 developers to launch a new product
• Reduced customer churn by 15% by implementing improved onboarding"
                          className="min-h-[120px] bg-background/50"
                        />
                        <p className="text-sm text-muted-foreground mt-1">
                          List achievements with bullet points (•) or new lines
                        </p>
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
                  <h2 className="text-xl font-semibold text-primary">
                    Education
                  </h2>
                  <Button
                    onClick={addEducation}
                    variant="outline"
                    className="flex items-center gap-1"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Add Education
                  </Button>
                </div>

                {formData.education.map((education, index) => (
                  <div
                    key={education.id}
                    className="mb-6 p-4 border rounded-lg bg-muted/30"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-medium text-lg">
                        Education {index + 1}
                      </h3>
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
                        <Label htmlFor={`institution-${education.id}`}>
                          Institution
                        </Label>
                        <Input
                          id={`institution-${education.id}`}
                          value={education.institution}
                          onChange={(e) =>
                            handleEducationChange(
                              education.id,
                              "institution",
                              e.target.value
                            )
                          }
                          placeholder="University Name"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`degree-${education.id}`}>Degree</Label>
                        <Input
                          id={`degree-${education.id}`}
                          value={education.degree}
                          onChange={(e) =>
                            handleEducationChange(
                              education.id,
                              "degree",
                              e.target.value
                            )
                          }
                          placeholder="Bachelor of Science"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`field-${education.id}`}>
                          Field of Study
                        </Label>
                        <Input
                          id={`field-${education.id}`}
                          value={education.field}
                          onChange={(e) =>
                            handleEducationChange(
                              education.id,
                              "field",
                              e.target.value
                            )
                          }
                          placeholder="Computer Science"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`graduationDate-${education.id}`}>
                          Graduation Date
                        </Label>
                        <Input
                          id={`graduationDate-${education.id}`}
                          value={education.graduationDate}
                          onChange={(e) =>
                            handleEducationChange(
                              education.id,
                              "graduationDate",
                              e.target.value
                            )
                          }
                          placeholder="May 2023"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor={`edu-description-${education.id}`}>
                          Additional Information (Optional)
                        </Label>
                        <Textarea
                          id={`edu-description-${education.id}`}
                          value={education.description}
                          onChange={(e) =>
                            handleEducationChange(
                              education.id,
                              "description",
                              e.target.value
                            )
                          }
                          placeholder="GPA, relevant coursework, honors, etc."
                          className="min-h-[80px] bg-background/50"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Projects */}
            <Card className="border border-primary/10 shadow-md">
              <CardContent className="pt-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-primary">
                    Projects
                  </h2>
                  <Button
                    onClick={addProject}
                    variant="outline"
                    className="flex items-center gap-1"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Add Project
                  </Button>
                </div>

                {formData.projects.map((project, index) => (
                  <div
                    key={project.id}
                    className="mb-6 p-4 border rounded-lg bg-muted/30"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-medium text-lg">
                        Project {index + 1}
                      </h3>
                      {formData.projects.length > 1 && (
                        <Button
                          onClick={() => removeProject(project.id)}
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
                        <Label htmlFor={`project-name-${project.id}`}>
                          Project Name
                        </Label>
                        <Input
                          id={`project-name-${project.id}`}
                          value={project.name}
                          onChange={(e) =>
                            handleProjectChange(
                              project.id,
                              "name",
                              e.target.value
                            )
                          }
                          placeholder="E-Commerce Website"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`project-link-${project.id}`}>
                          Project Link (Optional)
                        </Label>
                        <Input
                          id={`project-link-${project.id}`}
                          value={project.link}
                          onChange={(e) =>
                            handleProjectChange(
                              project.id,
                              "link",
                              e.target.value
                            )
                          }
                          placeholder="https://github.com/username/project"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`project-start-${project.id}`}>
                          Start Date
                        </Label>
                        <Input
                          id={`project-start-${project.id}`}
                          value={project.startDate}
                          onChange={(e) =>
                            handleProjectChange(
                              project.id,
                              "startDate",
                              e.target.value
                            )
                          }
                          placeholder="Jan 2024"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`project-end-${project.id}`}>
                          End Date
                        </Label>
                        <Input
                          id={`project-end-${project.id}`}
                          value={project.endDate}
                          onChange={(e) =>
                            handleProjectChange(
                              project.id,
                              "endDate",
                              e.target.value
                            )
                          }
                          placeholder="Mar 2024"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor={`project-technologies-${project.id}`}>
                          Technologies Used
                        </Label>
                        <Input
                          id={`project-technologies-${project.id}`}
                          value={project.technologies}
                          onChange={(e) =>
                            handleProjectChange(
                              project.id,
                              "technologies",
                              e.target.value
                            )
                          }
                          placeholder="React, Node.js, MongoDB, Express.js"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor={`project-description-${project.id}`}>
                          Description
                        </Label>
                        <Textarea
                          id={`project-description-${project.id}`}
                          value={project.description}
                          onChange={(e) =>
                            handleProjectChange(
                              project.id,
                              "description",
                              e.target.value
                            )
                          }
                          placeholder="Describe your project, what it does, and your key contributions..."
                          className="min-h-[100px] bg-background/50"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card className="border border-primary/10 shadow-md">
              <CardContent className="pt-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-primary">
                    Achievements
                  </h2>
                  <Button
                    onClick={addAchievement}
                    variant="outline"
                    className="flex items-center gap-1"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Add Achievement
                  </Button>
                </div>

                {formData.achievements.map((achievement, index) => (
                  <div
                    key={achievement.id}
                    className="mb-6 p-4 border rounded-lg bg-muted/30"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-medium text-lg">
                        Achievement {index + 1}
                      </h3>
                      {formData.achievements.length > 1 && (
                        <Button
                          onClick={() => removeAchievement(achievement.id)}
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
                        <Label htmlFor={`achievement-title-${achievement.id}`}>
                          Achievement Title
                        </Label>
                        <Input
                          id={`achievement-title-${achievement.id}`}
                          value={achievement.title}
                          onChange={(e) =>
                            handleAchievementChange(
                              achievement.id,
                              "title",
                              e.target.value
                            )
                          }
                          placeholder="Dean's List Honor Roll"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`achievement-date-${achievement.id}`}>
                          Date
                        </Label>
                        <Input
                          id={`achievement-date-${achievement.id}`}
                          value={achievement.date}
                          onChange={(e) =>
                            handleAchievementChange(
                              achievement.id,
                              "date",
                              e.target.value
                            )
                          }
                          placeholder="May 2023"
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label
                          htmlFor={`achievement-description-${achievement.id}`}
                        >
                          Description
                        </Label>
                        <Textarea
                          id={`achievement-description-${achievement.id}`}
                          value={achievement.description}
                          onChange={(e) =>
                            handleAchievementChange(
                              achievement.id,
                              "description",
                              e.target.value
                            )
                          }
                          placeholder="Describe your achievement and its significance..."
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
                <h2 className="text-xl font-semibold mb-4 text-primary">
                  Skills
                </h2>
                <div className="space-y-2">
                  <Label htmlFor="skills">Key Skills</Label>
                  <Textarea
                    id="skills"
                    value={formData.skills}
                    onChange={handleSkillsChange}
                    placeholder="Example: JavaScript, React, Node.js, TypeScript, HTML, CSS, Git, AWS, Docker, Jest, Agile, REST APIs"
                    className="min-h-[100px] bg-background/50"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Separate skills with commas or new lines
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center mt-8">
              <Button
                onClick={generateResume}
                size="lg"
                className="px-8 py-6 text-lg font-semibold"
              >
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
  );
}
