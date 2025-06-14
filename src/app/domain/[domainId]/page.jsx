"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Brain, BookOpen, Code2, FileQuestion, Target } from "lucide-react";
import { Toaster, toast } from "sonner";

export default function DomainPage() {
  const params = useParams();  const [content, setContent] = useState({
    roadmap: [],
    resources: [],
    projects: [],
    interview: [],
    about: null
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("roadmap");
  const domainId = params.domainId;  async function fetchContent(contentType) {
    try {
      console.log(`Fetching ${contentType} for ${domainId}...`);
      const response = await fetch("/api/generate-domain-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domainId, contentType }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Failed to generate content");
      }

      if (!data.content) {
        throw new Error("No content received from the server");
      }
      
      console.log(`Successfully fetched ${contentType}`);
      return data.content;
    } catch (error) {
      console.error(`Error fetching ${contentType}:`, error);      
      toast.error(`Failed to load ${contentType}`, {
        description: error.message || "Please try refreshing the page.",
        duration: 5000,
      });
      return contentType === "about" ? null : [];
    }
  }

  useEffect(() => {
    async function generateContent() {
      setLoading(true);
      try {        const [roadmap, resources, projects, interview, about] = await Promise.all([
          fetchContent("roadmap"),
          fetchContent("resources"),
          fetchContent("projects"),
          fetchContent("interview"),
          fetchContent("about"),
        ]);        setContent({
          roadmap,
          resources,
          projects,
          interview,
          about
        });
        setLoading(false);
      } catch (error) {
        console.error("Error generating content:", error);
        setLoading(false);
      }
    }

    generateContent();
  }, [domainId]);
  return (
    <>
      <div className="min-h-screen bg-[#0A0A0A] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 capitalize">
            {domainId.replace(/-/g, " ")}
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Master {domainId.replace(/-/g, " ")} with our comprehensive learning path and resources
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          </div>
        ) : (
          <Tabs defaultValue="about" className="w-full">
            <TabsList className="grid w-full grid-cols-1 md:grid-cols-5 sm:grid-cols-5 xl:grid-cols-5 h-full mb-8">
              <TabsTrigger value="about" className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                About & Trends
              </TabsTrigger>
              <TabsTrigger value="roadmap" className="flex items-center gap-2">
                <Brain className="w-4 h-4" />
                Learning Path
              </TabsTrigger>
              <TabsTrigger value="resources" className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Resources
              </TabsTrigger>
              <TabsTrigger value="projects" className="flex items-center gap-2">
                <Code2 className="w-4 h-4" />
                Projects
              </TabsTrigger>
              <TabsTrigger value="interview" className="flex items-center gap-2">
                <FileQuestion className="w-4 h-4" />
                Interview Q&A
              </TabsTrigger>              
            </TabsList>

            <TabsContent value="roadmap">
              <Card>
                <CardHeader>
                  <CardTitle>Learning Roadmap</CardTitle>
                  <CardDescription>Step-by-step guide to master {domainId.replace(/-/g, " ")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {content.roadmap.map((topic, index) => (
                      <AccordionItem key={index} value={`item-${index}`}>
                        <AccordionTrigger>{topic.topic}</AccordionTrigger>
                        <AccordionContent>
                          <ul className="list-disc pl-6 space-y-2">
                            {topic.subtopics.map((subtopic, idx) => (
                              <li key={idx} className="text-gray-400">{subtopic}</li>
                            ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="resources">
              <Card>
                <CardHeader>
                  <CardTitle>Learning Resources</CardTitle>
                  <CardDescription>Curated list of the best resources to learn {domainId.replace(/-/g, " ")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {content.resources.map((resource, index) => (
                      <Card key={index} className="p-4">
                        <h3 className="font-semibold text-lg mb-2">{resource.title}</h3>
                        <p className="text-sm text-gray-400 mb-2">Type: {resource.type}</p>
                        <a href={resource.link} target="_blank" rel="noopener noreferrer" 
                           className="text-blue-500 hover:text-blue-400 text-sm">
                          Visit Resource →
                        </a>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="projects">
              <Card>
                <CardHeader>
                  <CardTitle>Practice Projects</CardTitle>
                  <CardDescription>Build real-world projects to strengthen your skills</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {content.projects.map((project, index) => (
                      <Card key={index} className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold text-lg">{project.title}</h3>
                          <span className={`px-2 py-1 rounded text-xs ${
                            project.difficulty === "Beginner" ? "bg-green-500/20 text-green-500" :
                            project.difficulty === "Intermediate" ? "bg-yellow-500/20 text-yellow-500" :
                            "bg-red-500/20 text-red-500"
                          }`}>
                            {project.difficulty}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400">{project.description}</p>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="interview">
              <Card>
                <CardHeader>
                  <CardTitle>Interview Questions</CardTitle>
                  <CardDescription>Common interview questions and their answers</CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {content.interview.map((item, index) => (
                      <AccordionItem key={index} value={`question-${index}`}>
                        <AccordionTrigger>{item.question}</AccordionTrigger>
                        <AccordionContent>
                          <div className="prose prose-invert max-w-none">
                            <p className="text-gray-400 whitespace-pre-wrap">{item.answer}</p>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </TabsContent>            <TabsContent value="about">
              <Card>
                <CardHeader>
                  <CardTitle>About & Current Trends</CardTitle>
                  <CardDescription>Overview and latest developments in {domainId.replace(/-/g, " ")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  {content.about && (
                    <>
                      <div>
                        <h3 className="text-xl font-semibold mb-4">Overview</h3>
                        <p className="text-gray-400">{content.about.overview}</p>
                      </div>

                      <div>
                        <h3 className="text-xl font-semibold mb-4">Current Trends</h3>
                        <div className="grid gap-4">
                          {content.about.currentTrends.map((trend, index) => (
                            <Card key={index} className="p-4">
                              <h4 className="font-semibold text-lg mb-2">{trend.trend}</h4>
                              <p className="text-sm text-gray-400 mb-3">{trend.description}</p>
                              <div className="text-sm text-blue-400">Impact: {trend.impact}</div>
                            </Card>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xl font-semibold mb-4">Key Features</h3>
                        <div className="grid gap-4 md:grid-cols-2">
                          {content.about.keyFeatures.map((feature, index) => (
                            <Card key={index} className="p-4">
                              <h4 className="font-semibold mb-2">{feature.feature}</h4>
                              <p className="text-sm text-gray-400">{feature.description}</p>
                            </Card>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h3 className="text-xl font-semibold mb-2">Industry Adoption</h3>
                          <p className="text-gray-400">{content.about.industryAdoption}</p>
                        </div>
                        
                        <div>
                          <h3 className="text-xl font-semibold mb-2">Future Outlook</h3>
                          <p className="text-gray-400">{content.about.futureOutlook}</p>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}      </div>
      </div>
      <Toaster richColors closeButton position="top-center" expand={true} />
    </>
  );
}
