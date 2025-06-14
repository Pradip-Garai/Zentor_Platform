'use client';

import { useState } from 'react';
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
  Play, FileText, Code, Search, Book, Terminal, ActivitySquare
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

const ResourceIcon = ({ type }) => {
  const iconClass = "h-4 w-4";
  switch (type?.toLowerCase()) {
    case 'video':
      return <Play className={iconClass} />;
    case 'article':
      return <FileText className={iconClass} />;
    case 'course':
      return <BookOpen className={iconClass} />;
    default:
      return <Book className={iconClass} />;
  }
};

const Page = () => {
  const [topic, setTopic] = useState('');
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateRoadmap = async (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Please enter a topic');
      return;
    }
    setLoading(true);
    setError(null);
    setRoadmap(null);

    try {
      const response = await fetch('/api/generate-roadmap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ topic }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate roadmap');
      }

      if (!data.roadmap || !Array.isArray(data.roadmap)) {
        throw new Error('Invalid roadmap data received');
      }

      setRoadmap(data.roadmap);
    } catch (err) {
      setError(err.message);
      setRoadmap(null);
    } finally {
      setLoading(false);
    }
  };

  const stageColors = [
    'bg-card/50 border-card-foreground',
    'bg-card/50 border-card-foreground',
    'bg-card/50 border-card-foreground',
    'bg-card/50 border-card-foreground',
 
  ];

  return (
    <div className="min-h-screen">
      <div className="container max-w-6xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-2xl md:text-5xl font-bold tracking-tight mb-2">Learning Roadmap Generator
          </h1>
          <p className="text-sm md:text-xl text-muted-foreground mb-10">
            Generate a personalized learning path for any topic

          </p>

          <div className="max-w-md mx-auto">
            <form onSubmit={generateRoadmap} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="topic" className="text-lg">What do you want to learn?</Label>
                <div className="relative mt-2 border-1 border-card-foreground rounded-lg">
                  <Search className="absolute left-3 top-4 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="topic"
                    className="pl-10 h-12 text-sm md:text-lg"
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
                className="w-full h-12 text-lg transition-all hover:scale-[1.02]"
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

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Alert variant="destructive" className="mb-8 max-w-xl mx-auto">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </motion.div>
          )}

          {roadmap && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-4xl mx-auto"
            >
              <Accordion type="single" collapsible className="space-y-4">
                {roadmap.map((stage, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <AccordionItem value={`item-${index}`} className={`border rounded-lg ${stageColors[index]}`}>
                      <AccordionTrigger className="px-6 py-4 hover:no-underline">
                        <div className="flex items-center space-x-4 text-left">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="text-xl font-semibold">{stage.stage}</h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              {stage.duration}
                            </p>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <Card className="m-4 border-none shadow-lg">
                          <div className="prose dark:prose-invert max-w-none mb-6">
                            <p className="text-lg text-muted-foreground leading-relaxed">
                              {stage.description}
                            </p>
                          </div>

                          <Tabs defaultValue="topics" className="w-full">
                            <TabsList className="grid w-full h-full grid-cols-1 md:grid-cols-3 mb-4">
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
                              {stage.topics.map((topic, i) => (
                                <Card key={i} className="p-4">
                                  <h4 className="text-lg font-semibold mb-2">{topic.name}</h4>
                                  <p className="text-muted-foreground mb-4">{topic.description}</p>
                                  {topic.keyPoints && (
                                    <div className="space-y-2">
                                      <h5 className="font-medium">Key Points:</h5>
                                      <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                                        {topic.keyPoints.map((point, j) => (
                                          <li key={j}>{point}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </Card>
                              ))}
                            </TabsContent>

                            <TabsContent value="resources" className="mt-4 space-y-4">
                              {stage.resources.map((resource, i) => (
                                <Card key={i} className="p-4 hover:bg-accent transition-colors">
                                  <div className="flex items-start justify-between">
                                    <div className="space-y-2">
                                      <div className="flex items-center space-x-2">
                                        <ResourceIcon type={resource.type} />
                                        <h5 className="font-semibold">{resource.name}</h5>
                                      </div>
                                      <p className="text-sm text-muted-foreground">
                                        {resource.description}
                                      </p>
                                      <div className="flex gap-2">
                                        <Badge variant="secondary">
                                          {resource.type}
                                        </Badge>
                                        {resource.duration && (
                                          <Badge variant="outline">
                                            {resource.duration}
                                          </Badge>
                                        )}
                                        {resource.isPaid && (
                                          <Badge variant="secondary" className="bg-amber-500/10 text-amber-500">
                                            Paid
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                    {resource.url && (
                                      <a
                                        href={resource.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="shrink-0 inline-flex items-center text-primary hover:text-primary/80 transition-colors"
                                      >
                                        <span className="mr-1">Open</span>
                                        <ExternalLink className="h-4 w-4" />
                                      </a>
                                    )}
                                  </div>
                                </Card>
                              ))}
                            </TabsContent>

                            <TabsContent value="projects" className="mt-4 space-y-4">
                              {stage.projects.map((project, i) => (
                                <Card key={i} className="p-4">
                                  <h4 className="text-lg font-semibold mb-2">{project.name}</h4>
                                  <p className="text-muted-foreground mb-4">{project.description}</p>
                                  {project.steps && (
                                    <div className="space-y-2">
                                      <h5 className="font-medium">Implementation Steps:</h5>
                                      <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                                        {project.steps.map((step, j) => (
                                          <li key={j}>{step}</li>
                                        ))}
                                      </ol>
                                    </div>
                                  )}
                                </Card>
                              ))}
                            </TabsContent>
                          </Tabs>
                        </Card>
                      </AccordionContent>
                    </AccordionItem>
                  </motion.div>
                ))}
              </Accordion>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Page;