"use client";

import { useParams } from "next/navigation";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Brain, BookOpen, Code2, FileQuestion, Target, Sparkles } from "lucide-react";
import { Toaster, toast } from "sonner";
import { MultiStepLoader } from "@/components/ui/multi-step-loader";
import { LoadingScreen } from "@/components/ui/loading-screen";

// Cache for domain content
const domainCache = new Map();

export default function DomainPage() {
    const params = useParams(); 
    const [content, setContent] = useState({
        roadmap: [],
        resources: [],
        projects: [],
        interview: [],
        about: null
    });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("roadmap");
    const domainId = params.domainId; 
    
    // Loading states for multi-step loader
    const loadingStates = [
        {
            text: "Analyzing your domain request...",
        },
        {
            text: "Gathering learning path information...",
        },
        {
            text: "Curating relevant resources...",
        },
        {
            text: "Designing practice projects...",
        },
        {
            text: "Preparing interview questions...",
        },
        {
            text: "Finalizing your personalized learning experience...",
        }
    ];    async function fetchContent(contentType) {
        // Create a cache key for this domain and content type
        const cacheKey = `${domainId}:${contentType}`;
        
        // Check if we have cached data
        if (domainCache.has(cacheKey)) {
            console.log(`Using cached ${contentType} for ${domainId}`);
            return domainCache.get(cacheKey);
        }
        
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
            
            // Cache the fetched content
            domainCache.set(cacheKey, data.content);
            console.log(`Successfully fetched ${contentType} and added to cache`);
            return data.content;
        } catch (error) {
            console.error(`Error fetching ${contentType}:`, error);
            toast.error(`Failed to load ${contentType}`, {
                description: error.message || "Please try refreshing the page.",
                duration: 5000,
            });
            return contentType === "about" ? null : [];
        }
    }// Store the domainId to prevent regeneration when it hasn't changed
    const [processedDomainId, setProcessedDomainId] = useState(null);
      // Use a ref to track if data has been loaded
    const dataLoadedRef = React.useRef(false);
    
    useEffect(() => {
        async function generateContent() {
            // If the domain hasn't changed and we've already processed it, don't fetch again
            if (domainId === processedDomainId && dataLoadedRef.current) {
                console.log("Content already loaded for this domain, skipping fetch");
                return;
            }
            
            setLoading(true);
            try {
                console.log("Fetching content for domain:", domainId);
                const [roadmap, resources, projects, interview, about] = await Promise.all([
                    fetchContent("roadmap"),
                    fetchContent("resources"),
                    fetchContent("projects"),
                    fetchContent("interview"),
                    fetchContent("about"),
                ]); 
                
                // Store the content and mark this domainId as processed
                setContent({
                    roadmap,
                    resources,
                    projects,
                    interview,
                    about
                });
                setProcessedDomainId(domainId);
                dataLoadedRef.current = true;
                setLoading(false);
            } catch (error) {
                console.error("Error generating content:", error);
                setLoading(false);
            }
        }        
        generateContent();
    }, [domainId, processedDomainId]);
    return (
        <>
            <div className="min-h-screen -mt-10 bg-background py-15 px-4 sm:px-6 lg:px-8">
                <div className="fixed inset-0 -z-10 h-full w-full bg-white bg-[radial-gradient(#222222_1px,transparent_1px)] [background-size:16px_16px] opacity-10"></div>

                <div className="max-w-7xl mx-auto">
                    <motion.div
                        className="text-center mb-12 relative"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[200px] bg-blue-500/30 rounded-full blur-3xl opacity-20"></div>
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[200px] bg-purple-500/30 rounded-full blur-3xl opacity-20 rotate-45"></div>

                        <motion.h1
                            className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-400 mb-3 uppercase relative"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.2 }}
                        >
                            {domainId.replace(/-/g, " ")}
                        </motion.h1>
                        <motion.p
                            className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto font-medium"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.4 }}
                        >
                            Master {domainId.replace(/-/g, " ")} with our comprehensive learning path and resources
                        </motion.p>                    </motion.div>
                      {/* Only show the MultiStepLoader when loading */}                    {loading && (
                        <>
                            <MultiStepLoader
                                loadingStates={loadingStates}
                                loading={loading}
                                duration={2500}
                                loop={true}
                            />
                            <div className="flex justify-center items-center min-h-[400px]">
                                {/* No additional loader needed as MultiStepLoader is already showing */}
                            </div>
                        </>
                    )}

                    {!loading && (
                        <Tabs defaultValue="about" className="w-full">
                            <TabsList className="grid w-full grid-cols-1 md:grid-cols-5 sm:grid-cols-5 xl:grid-cols-5 h-full mb-8 relative bg-gradient-to-b from-gray-900/50 to-gray-900/30 backdrop-blur-xl border border-gray-800/50 rounded-lg p-1">
                                <motion.div
                                    className="absolute inset-0 bg-gradient-to-r from-violet-600/20 via-blue-600/20 to-cyan-600/20 rounded-lg filter blur-md"
                                    animate={{
                                        opacity: [0.2, 0.3, 0.2],
                                        scale: [1, 1.02, 1],
                                    }}
                                    transition={{
                                        duration: 4,
                                        repeat: Infinity,
                                    }}
                                />
                                <TabsTrigger value="about" className="flex items-center gap-2 group relative overflow-hidden rounded-md data-[state=active]:bg-gradient-to-b from-gray-800/50 to-gray-900/50 data-[state=active]:shadow-lg data-[state=active]:border-gray-700/50 transition-all duration-300">
                                    <Target className="w-4 h-4 group-hover:text-blue-400 transition-colors" />
                                    <span className="relative z-10 group-hover:text-blue-400 transition-colors">About & Trends</span>
                                </TabsTrigger>
                                <TabsTrigger value="roadmap" className="flex items-center gap-2 group relative overflow-hidden rounded-md data-[state=active]:bg-gradient-to-b from-gray-800/50 to-gray-900/50 data-[state=active]:shadow-lg data-[state=active]:border-gray-700/50 transition-all duration-300">
                                    <Brain className="w-4 h-4 group-hover:text-blue-400 transition-colors" />
                                    <span className="relative z-10 group-hover:text-blue-400 transition-colors">Learning Path</span>
                                </TabsTrigger>
                                <TabsTrigger value="resources" className="flex items-center gap-2 group relative overflow-hidden rounded-md data-[state=active]:bg-gradient-to-b from-gray-800/50 to-gray-900/50 data-[state=active]:shadow-lg data-[state=active]:border-gray-700/50 transition-all duration-300">
                                    <BookOpen className="w-4 h-4 group-hover:text-blue-400 transition-colors" />
                                    <span className="relative z-10 group-hover:text-blue-400 transition-colors">Resources</span>
                                </TabsTrigger>
                                <TabsTrigger value="projects" className="flex items-center gap-2 group relative overflow-hidden rounded-md data-[state=active]:bg-gradient-to-b from-gray-800/50 to-gray-900/50 data-[state=active]:shadow-lg data-[state=active]:border-gray-700/50 transition-all duration-300">
                                    <Code2 className="w-4 h-4 group-hover:text-blue-400 transition-colors" />
                                    <span className="relative z-10 group-hover:text-blue-400 transition-colors">Projects</span>
                                </TabsTrigger>
                                <TabsTrigger value="interview" className="flex items-center gap-2 group relative overflow-hidden rounded-md data-[state=active]:bg-gradient-to-b from-gray-800/50 to-gray-900/50 data-[state=active]:shadow-lg data-[state=active]:border-gray-700/50 transition-all duration-300">
                                    <FileQuestion className="w-4 h-4 group-hover:text-blue-400 transition-colors" />
                                    <span className="relative z-10 group-hover:text-blue-400 transition-colors">Interview Q&A</span>
                                </TabsTrigger>
                            </TabsList>            
                            <TabsContent value="roadmap">
                                <Card className="border border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-gray-900/30 backdrop-blur-xl shadow-xl">
                                    <CardHeader className="border-b border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-transparent">
                                        <CardTitle className="text-2xl bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">Learning Roadmap</CardTitle>
                                        <CardDescription className="text-gray-400">Step-by-step guide to master {domainId.replace(/-/g, " ")}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="pt-6">
                                        <Accordion type="single" collapsible className="w-full">
                                            {content.roadmap.map((topic, index) => (
                                                <AccordionItem
                                                    key={index}
                                                    value={`item-${index}`}
                                                    className="group border-b border-gray-800/50 last:border-none"
                                                >
                                                    <AccordionTrigger className="hover:bg-gradient-to-r hover:from-gray-800/50 hover:to-transparent py-4 px-4 -mx-4 rounded-lg transition-all duration-300">
                                                        <motion.div
                                                            initial={{ opacity: 0, x: -20 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            transition={{ delay: index * 0.1 }}
                                                            className="flex items-center gap-3"
                                                        >
                                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500/10 to-blue-500/10 flex items-center justify-center text-blue-400 font-semibold">
                                                                {index + 1}
                                                            </div>
                                                            <span className="text-lg text-gray-200 group-hover:text-white transition-colors">{topic.topic}</span>
                                                        </motion.div>
                                                    </AccordionTrigger>
                                                    <AccordionContent className="pt-2 pb-4">
                                                        <ul className="space-y-3 pl-11">
                                                            {topic.subtopics.map((subtopic, idx) => (
                                                                <motion.li
                                                                    key={idx}
                                                                    initial={{ opacity: 0, x: -20 }}
                                                                    animate={{ opacity: 1, x: 0 }}
                                                                    transition={{ delay: idx * 0.05 }}
                                                                    className="text-gray-400 hover:text-gray-300 transition-colors relative"
                                                                >
                                                                    <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-400/50"></div>
                                                                    {subtopic}
                                                                </motion.li>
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
                                <Card className="border border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-gray-900/30 backdrop-blur-xl shadow-xl">
                                    <CardHeader className="border-b border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-transparent">
                                        <CardTitle className="text-2xl bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">Learning Resources</CardTitle>
                                        <CardDescription className="text-gray-400">Curated list of the best resources to learn {domainId.replace(/-/g, " ")}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="pt-6">
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            {content.resources.map((resource, index) => (
                                                <motion.div
                                                    key={index}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: index * 0.1 }}
                                                >
                                                    <Card className="group relative overflow-hidden border border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-gray-900/30 hover:from-gray-800/50 hover:to-gray-900/40 transition-all duration-300">
                                                        <div className="absolute inset-0 bg-gradient-to-r from-gray-600/10 to-gray-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                                        <div className="p-4 relative z-10">
                                                            <div className="flex items-start justify-between mb-3">
                                                                <h3 className="font-semibold text-lg text-gray-200 group-hover:text-white transition-colors">{resource.title}</h3>
                                                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/10 text-blue-400 border border-cyan-500/10">
                                                                    {resource.type}
                                                                </span>
                                                            </div>
                                                            <a
                                                                href={resource.link}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-400/70 transition-colors group/link"
                                                            >
                                                                <span>Visit Resource</span>
                                                                <motion.span
                                                                    animate={{ x: [0, 4, 0] }}
                                                                    transition={{ duration: 1.5, repeat: Infinity }}
                                                                >→</motion.span>
                                                            </a>
                                                        </div>
                                                    </Card>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>            <TabsContent value="projects">
                                <Card className="border border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-gray-900/30 backdrop-blur-xl shadow-xl">
                                    <CardHeader className="border-b border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-transparent">
                                        <CardTitle className="text-2xl bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">Practice Projects</CardTitle>
                                        <CardDescription className="text-gray-400">Build real-world projects to strengthen your skills</CardDescription>
                                    </CardHeader>
                                    <CardContent className="pt-6">
                                        <div className="grid gap-6">
                                            {content.projects.map((project, index) => (
                                                <motion.div
                                                    key={index}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: index * 0.1 }}
                                                >
                                                    <Card className="group relative overflow-hidden border border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-gray-900/30 hover:from-gray-800/50 hover:to-gray-900/40 transition-all duration-300">
                                                        <div className="absolute inset-0 bg-gradient-to-r from-gray-600/10 to-gray-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                                        <div className="p-6 relative z-10">
                                                            <div className="flex justify-between items-start gap-4 mb-4">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400/10 to-cyan-400/10 flex items-center justify-center">
                                                                        <Code2 className="w-5 h-5 text-blue-400" />
                                                                    </div>
                                                                    <h3 className="font-semibold text-lg text-gray-200 group-hover:text-white transition-colors">{project.title}</h3>
                                                                </div>
                                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${project.difficulty === "Beginner" ? "bg-green-500/10 text-green-400 border border-green-500/20" :
                                                                        project.difficulty === "Intermediate" ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20" :
                                                                            "bg-red-500/10 text-red-400 border border-red-500/20"
                                                                    }`}>
                                                                    {project.difficulty}
                                                                </span>
                                                            </div>
                                                            <p className="text-gray-400 group-hover:text-gray-300 transition-colors">{project.description}</p>
                                                        </div>
                                                    </Card>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>            
                            <TabsContent value="interview">
                                <Card className="border border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-gray-900/30 backdrop-blur-xl shadow-xl">
                                    <CardHeader className="border-b border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-transparent">
                                        <CardTitle className="text-2xl bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">Interview Questions</CardTitle>
                                        <CardDescription className="text-gray-400">Common interview questions and their answers</CardDescription>
                                    </CardHeader>
                                    <CardContent className="pt-6">
                                        <Accordion type="single" collapsible className="w-full">
                                            {content.interview.map((item, index) => (
                                                <AccordionItem
                                                    key={index}
                                                    value={`question-${index}`}
                                                    className="group border-b border-gray-800/50 last:border-none"
                                                >
                                                    <AccordionTrigger className="hover:bg-gradient-to-r hover:from-gray-800/50 hover:to-transparent py-4 px-4 -mx-4 rounded-lg transition-all duration-300">
                                                        <motion.div
                                                            initial={{ opacity: 0, x: -20 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            transition={{ delay: index * 0.1 }}
                                                            className="flex items-center gap-4"
                                                        >
                                                            <div className="w-8 h-8 shrink-0 rounded-full bg-gradient-to-br from-blue-400/20 to-cyan-400/20 flex items-center justify-center text-blue-400 font-medium">
                                                                Q{index + 1}
                                                            </div>
                                                            <span className="text-left text-gray-200 group-hover:text-white transition-colors">{item.question}</span>
                                                        </motion.div>
                                                    </AccordionTrigger>
                                                    <AccordionContent className="pt-2 pb-4">
                                                        <div className="pl-12 relative">
                                                            <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-gradient-to-br from-green-400/20 to-green-700/20 flex items-center justify-center text-green-500 font-medium">
                                                                A
                                                            </div>
                                                            <div className="prose prose-invert max-w-none">
                                                                <p className="text-gray-400 whitespace-pre-wrap leading-relaxed">{item.answer}</p>
                                                            </div>
                                                        </div>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            ))}
                                        </Accordion>
                                    </CardContent>
                                </Card>
                            </TabsContent><TabsContent value="about">              
                                <Card className="border border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-gray-900/30 backdrop-blur-xl shadow-xl">
                                <CardHeader className="border-b border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-transparent">
                                    <CardTitle className="text-2xl bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">About & Current Trends</CardTitle>
                                    <CardDescription className="text-gray-400">Overview and latest developments in {domainId.replace(/-/g, " ")}</CardDescription>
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
                                                    {content.about.currentTrends.map((trend, index) => (<Card key={index} className="p-4 border border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-gray-900/30 hover:from-gray-800/50 hover:to-gray-900/40 transition-all duration-300 group">
                                                        <motion.h4
                                                            className="font-semibold text-lg mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400"
                                                            initial={{ opacity: 0, y: 20 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: index * 0.1 }}
                                                        >
                                                            {trend.trend}
                                                        </motion.h4>
                                                        <p className="text-sm text-gray-400 mb-3 group-hover:text-gray-300 transition-colors">{trend.description}</p>
                                                        <div className="text-sm font-normal bg-gradient-to-r from-blue-400/10 to-cyan-400/10 text-blue-400/90 px-3 py-1 rounded-md inline-block">
                                                            Impact: {trend.impact}
                                                        </div>
                                                    </Card>
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <h3 className="text-xl font-semibold mb-4">Key Features</h3>
                                                <div className="grid gap-4 md:grid-cols-2">
                                                    {content.about.keyFeatures.map((feature, index) => (<Card key={index} className="p-4 border border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-gray-900/30 hover:from-gray-700/20 hover:to-gray-700/20 transition-all duration-300 group relative overflow-hidden">
                                                        <div className="absolute inset-0 bg-gradient-to-r  opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                                        <h4 className="font-semibold mb-2 text-gray-200 group-hover:text-white transition-colors relative z-10">{feature.feature}</h4>
                                                        <p className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors relative z-10">{feature.description}</p>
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
                            </Card>                            </TabsContent>
                        </Tabs>
                    )}      
                    </div>
            </div>
        </>
    );
}
