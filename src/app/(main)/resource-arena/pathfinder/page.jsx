'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { motion, AnimatePresence } from "framer-motion"
import {
  Loader2, BookOpen, ExternalLink, CheckCircle2, ArrowRight,
  Play, FileText, Code, Search, Book, Terminal, ActivitySquare,
  BarChart4, Sparkles, Lightbulb
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { DotBackground } from "@/components/ui/DotBackground"
import { RoadmapNode } from "@/components/ui/roadmap-node"
import { FadeInContent, ProgressLine } from "@/components/ui/animation-elements"
import { MultiStepLoader } from "@/components/ui/multi-step-loader"
import { LoadingScreen } from '@/components/ui/loading-screen';

const ResourceIcon = ({ type }) => {
  const iconClass = "h-5 w-5";
  switch (type?.toLowerCase()) {
    case 'video':
      return <Play className={iconClass} />;
    case 'article':
      return <FileText className={iconClass} />;    case 'course':
      return <BookOpen className={iconClass} />;
    case 'documentation':
      return <Book className={iconClass} />;
    case 'tutorial':
      return <ActivitySquare className={iconClass} />;
    case 'tool':
      return <Terminal className={iconClass} />;
    case 'github':
      return <Code className={iconClass} />;
    case 'challenge':
      return <BarChart4 className={iconClass} />;
    case 'interactive':
      return <Lightbulb className={iconClass} />;    default:
      return <ExternalLink className={iconClass} />;
  }
};

const Page = () => {
  const [topic, setTopic] = useState('');
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);

  // Show loading screen on initial mount
  useEffect(() => {
    // Simulate backend fetch or wait for first backend call
    const timer = setTimeout(() => setPageLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  // Loading states for multi-step loader
  const loadingStates = [
    {
      text: "Analyzing your topic request...",
    },
    {
      text: "Breaking down learning components...",
    },
    {
      text: "Building a structured roadmap...",
    },
    {
      text: "Organizing topics by difficulty...",
    },
    {
      text: "Curating relevant learning resources...",
    },
    {
      text: "Creating practical projects...",
    },
    {
      text: "Finalizing your personalized learning path...",
    }
  ];

  const generateRoadmap = async (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Please enter a topic');
      return;
    }
    setLoading(true);
    setError(null);
    setRoadmap(null);    try {
      const response = await fetch('/api/generate-roadmap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ topic }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMessage = data.message || data.error || 'Failed to generate roadmap';
        console.error('API Error:', data);
        throw new Error(errorMessage);
      }

      if (!data.roadmap || !Array.isArray(data.roadmap)) {
        console.error('Invalid data structure:', data);
        throw new Error('Invalid roadmap data received. Please try again with a different topic.');
      }

      // Process the roadmap to clean up topic names and enhance resource display
      const processedRoadmap = data.roadmap.map(stage => ({
        ...stage,
        topics: stage.topics.map(topic => ({
          ...topic,
          // Store the original name and create a display name without numbers
          originalName: topic.name,
          name: topic.name.replace(/^[.\d\s#-]*(?:\w+\s*[-:.)\]]?\s+)?/g, '').trim()
        })),
        // Add additional metadata for resources
        resources: stage.resources.map(resource => {
          // Fix URLs that might be missing protocol
          let processedUrl = resource.url || "";
          let urlStatus = 'valid';
          
          if (!processedUrl) {
            urlStatus = 'missing';
          } else {
            // Add protocol if missing
            if (processedUrl.startsWith('www.')) {
              processedUrl = 'https://' + processedUrl;
            }
            
            // Check for common URL issues
            if (!processedUrl.startsWith('http')) {
              if (
                processedUrl.includes('youtube.com') || 
                processedUrl.includes('youtu.be') ||
                processedUrl.includes('.com') ||
                processedUrl.includes('.org') ||
                processedUrl.includes('.io') ||
                processedUrl.includes('.dev')
              ) {
                processedUrl = 'https://' + processedUrl;
              }
            }
            
            // Check for placeholder/example URLs
            const placeholderPatterns = [
              'example.com',
              'example.org',
              'sample',
              'placeholder',
              'yoursite',
              'domain.com',
              'website.com',
              'example'
            ];
            
            const hasPlaceholder = placeholderPatterns.some(pattern => 
              processedUrl.includes(pattern)
            );
            
            if (hasPlaceholder) {
              urlStatus = 'questionable';
            }
            
            // Flag resources where URL validation is questionable (from backend)
            if (resource.hasInvalidUrl) {
              urlStatus = 'questionable';
            }
          }
          
          return {
            ...resource,
            // If it's a verified fallback resource, highlight it
            verified: resource.isFallback === true,
            // Flag resources that replaced others
            isReplacement: resource.replacedOriginal ? true : false,
            // Ensure URL is properly formatted and always available
            url: processedUrl,
            // Determine URL validity status for UI
            urlStatus: urlStatus
          };
        })
      }));

      setRoadmap(processedRoadmap);
      
      // Log the first stage's topics to see the actual structure
      if (data.roadmap && data.roadmap.length > 0 && data.roadmap[0].topics) {
        console.log("First stage topics:", data.roadmap[0].topics.map(t => t.name));
      }    } catch (err) {
      console.error('Roadmap generation error:', err);
      setError(err.message || 'An unexpected error occurred. Please try again later.');
      setRoadmap(null);
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return <LoadingScreen message="Loading Pathfinder..." />;
  }

  return (
   <div className="relative mt-5 min-h-screen w-full overflow-hidden bg-black/90 flex flex-col items-center">
         <DotBackground className="absolute inset-0" />
         <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-3xl opacity-20"></div>
         <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-3xl opacity-20"></div>
         
      <div className="container max-w-6xl mx-auto px-4 py-12 relative z-10">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          {/* Decorative elements */}
          <div className="absolute top-0 -left-64 w-[500px] h-[500px] bg-blue-500/30 rounded-full blur-[120px] opacity-20"></div>
          <div className="absolute top-40 -right-64 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[120px] opacity-20"></div>
          
          <h1 className="text-3xl md:text-5xl h-20 md:h-15 lg:h-15 font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300">
            Your Personalized Learning Journey
          </h1>
          
          <p className="text-md md:text-lg text-muted-foreground mb-10 max-w-3xl mx-auto">
            Generate customized roadmaps for any skill or topic you want to master.
            Break down complex subjects into manageable learning steps.
          </p>

          <div className="max-w-lg mx-auto bg-background/70 backdrop-blur-md rounded-xl border border-border shadow-lg p-6">
            <form onSubmit={generateRoadmap} className="space-y-5">
              <div className="space-y-3">
                <Label htmlFor="topic" className="text-lg font-medium flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-primary" /> 
                  What do you want to learn?
                </Label>
                <div className="relative mt-2 rounded-lg overflow-hidden shadow-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="topic"
                    className="pl-10 h-12 text-base md:text-lg ring-offset-background transition-all duration-200 border-2 focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary"
                    placeholder="Enter a topic (e.g., JavaScript, Machine Learning)"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>              
              <Button
                type="submit"
                size="lg"
                className="w-full h-12 text-lg transition-all hover:scale-[1.02] hover:shadow-lg shadow-sm bg-gradient-to-r from-primary to-primary/80"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Generating your roadmap...
                  </>
                ) : (
                  <>
                    Generate Roadmap
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </form>
          </div>
        </motion.div>        
        {/* Multi-step loader */}
        <MultiStepLoader
          loadingStates={loadingStates}
          loading={loading}
          duration={2500}
          loop={true}
        />
        
        {/* Error message */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >              <Alert variant="destructive" className="mb-8 max-w-xl mx-auto">
                <AlertTitle className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  Error Generating Roadmap
                </AlertTitle>
                <AlertDescription className="mt-2">
                  <p>{error}</p>
                  <div className="mt-4">
                    <p className="text-sm font-medium">Suggestions:</p>
                    <ul className="list-disc list-inside text-sm mt-1 space-y-1">
                      <li>Try a more specific topic (e.g., "React.js for beginners" instead of just "React")</li>
                      <li>Check if your topic is a recognized technology or subject</li>
                      <li>Try again in a few minutes if the service is busy</li>
                    </ul>
                  </div>
                </AlertDescription>
              </Alert>
            </motion.div>
          )}

          {/* Roadmap content */}
          {roadmap && (
            <div className="mt-12">
              <motion.h2
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-2xl md:text-3xl font-bold text-center mb-8"
              >
                Learning Path for <span className="text-primary">{topic}</span>
              </motion.h2>
              
              <div className="relative max-w-5xl mx-auto">
                <div className="absolute left-[42px] top-10 bottom-10 w-1 bg-gradient-to-b from-primary/30 to-primary/5 rounded-full hidden md:block" />
                
                <div className="space-y-8 relative">
                  {roadmap.map((stage, index) => (
                    <FadeInContent key={index} delay={index * 0.1} className="relative">
                      <div className="border rounded-xl overflow-hidden bg-background/80 backdrop-blur-sm shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer group">
                        <Accordion type="single" collapsible className="w-full" defaultValue={`item-${index === 0 ? 0 : ''}`}>
                          <AccordionItem value={`item-${index}`} className="border-none">
                            <AccordionTrigger className="px-6 py-5 hover:no-underline data-[state=open]:bg-muted/50 group-hover:bg-muted/30 w-full focus-visible:outline-none focus-visible:ring focus-visible:ring-primary/20 transition-all duration-200">
                              <div className="flex items-center space-x-4 text-left w-full pointer-events-none">
                                <div className="relative">
                                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold text-lg shadow-md shadow-primary/20">
                                    {index + 1}
                                  </div>
                                  {index < roadmap.length - 1 && (
                                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 h-8 w-0.5 bg-muted-foreground/20 md:hidden" />
                                  )}
                                </div>
                                <div>
                                  <h3 className="text-xl font-semibold">{stage.stage}</h3>                                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                    <BarChart4 className="h-4 w-4" />
                                    <span>{stage.duration}</span>
                                    <span className="inline-block w-1 h-1 rounded-full bg-muted-foreground/50" />
                                    <span>{stage.topics?.length || 0} topics</span>
                                  </div>
                                </div>
                              </div>
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="px-6 pt-2 pb-6">
                                <div className="prose dark:prose-invert max-w-none mb-6 text-lg text-muted-foreground leading-relaxed">
                                  {stage.description}
                                </div>

                                <Tabs defaultValue="topics" className="w-full">
                                  <TabsList className="grid w-full h-full grid-cols-1 md:grid-cols-3 mb-6">
                                    <TabsTrigger value="topics" className="flex items-center gap-2">
                                      <ActivitySquare className="h-4 w-4" />
                                      Key Topics
                                    </TabsTrigger>
                                    <TabsTrigger value="resources" className="flex items-center gap-2">
                                      <BookOpen className="h-4 w-4" />
                                      Learning Resources
                                    </TabsTrigger>
                                    <TabsTrigger value="projects" className="flex items-center gap-2">
                                      <Terminal className="h-4 w-4" />
                                      Practice Projects
                                    </TabsTrigger>
                                  </TabsList>

                                  <TabsContent value="topics" className="mt-4 space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {stage.topics.map((topic, i) => (
                                        <Card key={i} className="p-5 border bg-card/50 backdrop-blur-sm hover:shadow-md transition-all">                                        <h4 className="text-lg font-semibold mb-2 flex items-center gap-2">                                        <RoadmapNode 
                                            id={`${index}-${i}`}
                                          />
                                          {topic.name}
                                        </h4>
                                          <p className="text-muted-foreground mb-4">{topic.description}</p>
                                          {topic.keyPoints && (
                                            <div className="space-y-2">
                                              <h5 className="font-medium">Key Points:</h5>
                                              <ul className="list-disc list-outside ml-5 text-sm text-muted-foreground space-y-1">
                                                {topic.keyPoints.map((point, j) => (
                                                  <li key={j}>{point}</li>
                                                ))}
                                              </ul>
                                            </div>
                                          )}
                                        </Card>
                                      ))}
                                    </div>
                                  </TabsContent>

                                  <TabsContent value="resources" className="mt-4 space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {stage.resources.map((resource, i) => (
                                        <motion.div 
                                          key={i}
                                          whileHover={{ y: -2, transition: { duration: 0.2 } }}
                                        >
                                          <Card className="p-5 hover:bg-accent/50 transition-colors h-full border shadow-sm">
                                            <div className="flex flex-col h-full">
                                              <div className="space-y-3 flex-grow">
                                                <div className="flex items-center space-x-2">
                                                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                                                    <ResourceIcon type={resource.type} />
                                                  </div>
                                                  <h5 className="font-semibold">
                                                    {resource.name}
                                                    {resource.isReplacement && (
                                                      <Badge variant="outline" className="ml-2 bg-blue-100 text-blue-800">
                                                        Replacement
                                                      </Badge>
                                                    )}
                                                  </h5>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                  {resource.description}
                                                </p>
                                              </div>
                                                <div className="mt-4 flex flex-wrap gap-2">
                                                <Badge variant="secondary" className="bg-primary/10 text-primary border-none">
                                                  {resource.type}
                                                </Badge>
                                                {resource.platform && (
                                                  <Badge variant="outline" className="bg-secondary/20">
                                                    {resource.platform}
                                                  </Badge>
                                                )}
                                                {resource.difficulty && (
                                                  <Badge variant="outline" className={`${
                                                    resource.difficulty === 'beginner' ? 'bg-green-100 text-green-800' : 
                                                    resource.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' : 
                                                    'bg-orange-100 text-orange-800'
                                                  }`}>
                                                    {resource.difficulty}
                                                  </Badge>
                                                )}
                                                {resource.estimatedTime && (
                                                  <Badge variant="outline" className="bg-blue-100 text-blue-800">
                                                    {resource.estimatedTime}
                                                  </Badge>
                                                )}
                                                {resource.isPaid && (
                                                  <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 border-none">
                                                    Paid
                                                  </Badge>
                                                )}
                                                
                                                {resource.isFallback && (
                                                  <Badge variant="outline" className="bg-purple-100 text-purple-800">
                                                    Verified Resource
                                                  </Badge>
                                                )}
                                                
                                                {resource.urlStatus === 'valid' && resource.url ? (
                                                  <a
                                                    href={resource.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="ml-auto inline-flex items-center gap-1 text-primary hover:underline text-sm font-medium"
                                                  >
                                                    <span>Open Resource</span>
                                                    <ExternalLink className="h-3 w-3" />
                                                  </a>
                                                ) : resource.urlStatus === 'questionable' ? (
                                                  <div className="ml-auto flex items-center">
                                                    <Badge variant="outline" className="bg-amber-100 text-amber-800 mr-2">
                                                      May be unavailable
                                                    </Badge>
                                                    <a
                                                      href={resource.url}
                                                      target="_blank"
                                                      rel="noopener noreferrer"
                                                      className="inline-flex items-center gap-1 text-amber-600 hover:underline text-sm font-medium"
                                                    >
                                                      <span>Try Resource</span>
                                                      <ExternalLink className="h-3 w-3" />
                                                    </a>
                                                  </div>
                                                ) : (
                                                  <span className="ml-auto text-sm text-amber-600">Resource URL not available</span>
                                                )}
                                              </div>
                                            </div>
                                          </Card>
                                        </motion.div>
                                      ))}
                                    </div>
                                  </TabsContent>

                                  <TabsContent value="projects" className="mt-4">
                                    <div className="grid grid-cols-1 gap-6">
                                      {stage.projects.map((project, i) => (
                                        <Card key={i} className="p-6 border bg-card/70 backdrop-blur-sm">                                          <h4 className="text-xl font-semibold mb-3 flex items-center gap-2">
                                            <Code className="h-5 w-5 text-primary" /> 
                                            {project.name}
                                            {project.isFallback && (
                                              <Badge variant="outline" className="ml-2 bg-purple-100 text-purple-800">
                                                Verified Project
                                              </Badge>
                                            )}
                                          </h4>
                                          <p className="text-muted-foreground mb-4 text-base">{project.description}</p>
                                          
                                          {/* Show skills */}
                                          {project.skills && project.skills.length > 0 && (
                                            <div className="mb-4">
                                              <h5 className="text-sm font-medium mb-2">Skills you'll practice:</h5>
                                              <div className="flex flex-wrap gap-2">
                                                {project.skills.map((skill, j) => (
                                                  <Badge key={j} variant="outline" className="bg-primary/5">
                                                    {skill}
                                                  </Badge>
                                                ))}
                                              </div>
                                            </div>
                                          )}
                                          
                                          {/* Estimated time */}
                                          {project.estimatedTime && (
                                            <div className="mb-4 flex items-center gap-2">
                                              <Badge className="bg-blue-100 text-blue-800 border-none">
                                                Time estimate: {project.estimatedTime}
                                              </Badge>
                                            </div>
                                          )}
                                          
                                          {/* Repository URL */}
                                          {project.repositoryUrl ? (
                                            <div className="mb-4">
                                              <a 
                                                href={project.repositoryUrl} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-2 text-primary hover:underline"
                                              >
                                                <Code className="h-4 w-4" />
                                                Starter code/examples
                                                <ExternalLink className="h-3 w-3" />
                                              </a>
                                            </div>
                                          ) : null}
                                          
                                          {project.steps && (
                                            <div className="space-y-3">
                                              <h5 className="font-medium text-lg">Implementation Steps:</h5>
                                              <ol className="list-decimal list-outside text-base text-muted-foreground space-y-2 ml-5">
                                                {project.steps.map((step, j) => (
                                                  <li key={j} className="pl-2">{step}</li>
                                                ))}
                                              </ol>
                                            </div>
                                          )}
                                        </Card>
                                      ))}
                                    </div>
                                  </TabsContent>
                                </Tabs>
                              </div>
                            </AccordionContent>                          </AccordionItem>
                        </Accordion>
                      </div>
                    </FadeInContent>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Empty state when no roadmap is generated yet */}
          {!loading && !roadmap && !error && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-16 text-center max-w-2xl mx-auto"
            >
              <div className="mb-6 p-4 bg-muted/50 rounded-full inline-block">
                <Lightbulb className="h-8 w-8 text-primary/70" />
              </div>
              <h3 className="text-xl md:text-2xl font-medium mb-3">Ready to start your learning journey?</h3>
              <p className="text-muted-foreground mb-6">
                Enter any topic above to generate a comprehensive learning roadmap tailored just for you. 
                From beginner to expert, we'll break it down into manageable steps.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm max-w-2xl mx-auto">
                <div className="flex flex-col items-center p-4 border rounded-lg bg-card/50">
                  <BarChart4 className="h-6 w-6 text-primary mb-2" />
                  <h4 className="font-medium">Structured Learning Path</h4>
                </div>
                <div className="flex flex-col items-center p-4 border rounded-lg bg-card/50">
                  <BookOpen className="h-6 w-6 text-primary mb-2" />
                  <h4 className="font-medium">Curated Resources</h4>
                </div>
                <div className="flex flex-col items-center p-4 border rounded-lg bg-card/50">
                  <Terminal className="h-6 w-6 text-primary mb-2" />
                  <h4 className="font-medium">Hands-on Projects</h4>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Page;