"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RoadmapNodeList } from '@/components/ui/roadmap-node';
import { FadeInContent, ProgressLine } from '@/components/ui/animation-elements';
import { motion } from 'framer-motion';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { Search as SearchIcon, X as XIcon, Code as CodeIcon, Layout as LayoutIcon, Brain as BrainIcon } from 'lucide-react';
import { toast, Toaster } from 'sonner';

// Mock data for frontend developer roadmap (to simulate API response)
const FRONTEND_ROADMAP = {
  id: "frontend",
  title: "Frontend Developer Roadmap",
  description: "Complete path to becoming a modern frontend developer",
  lastUpdated: "June 2025",
  sections: [
    {
      title: "1. Basic Frontend Knowledge",
      nodes: [
        {
          id: "html",
          title: "HTML",
          description: "Learn the basics of HTML, semantic HTML, forms and validations, conventions and best practices.",
          resources: [
            { title: "MDN Web Docs - HTML", url: "https://developer.mozilla.org/en-US/docs/Web/HTML" },
            { title: "HTML Full Course - FreeCodeCamp", url: "https://www.youtube.com/watch?v=pQN-pnXPaVg" }
          ],
          skills: ["Structure", "Semantics", "Accessibility"]
        },
        {
          id: "css",
          title: "CSS",
          description: "Learn the basics of CSS, making layouts, responsive design and media queries.",
          resources: [
            { title: "MDN Web Docs - CSS", url: "https://developer.mozilla.org/en-US/docs/Web/CSS" },
            { title: "CSS Crash Course - Traversy Media", url: "https://www.youtube.com/watch?v=yfoY53QXEnI" }
          ],
          skills: ["Styling", "Layout", "Responsive Design"]
        },
        {
          id: "javascript",
          title: "JavaScript",
          description: "Learn the basics of JavaScript, DOM manipulation, fetch API, ES6+ syntax.",
          resources: [
            { title: "MDN Web Docs - JavaScript", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
            { title: "JavaScript Crash Course - Traversy Media", url: "https://www.youtube.com/watch?v=hdI2bqOjy3c" }
          ],
          skills: ["Programming Logic", "DOM Manipulation", "Async Programming"]
        }
      ]
    },
    {
      title: "2. Frontend Frameworks",
      nodes: [
        {
          id: "react",
          title: "React",
          description: "Learn React including JSX, components, props, state, hooks, context API, and more.",
          resources: [
            { title: "React Documentation", url: "https://reactjs.org/docs/getting-started.html" },
            { title: "React Tutorial - Net Ninja", url: "https://www.youtube.com/watch?v=j942wKiXFu8&list=PL4cUxeGkcC9gZD-Tvwfod2gaISzfRiP9d" }
          ],
          skills: ["Component Architecture", "State Management", "Props & Context"]
        },
        {
          id: "vue",
          title: "Vue",
          description: "Learn Vue including Vue CLI, components, props, Vue Router, and more.",
          resources: [
            { title: "Vue Documentation", url: "https://vuejs.org/v2/guide/" },
            { title: "Vue.js Course - freeCodeCamp", url: "https://www.youtube.com/watch?v=4deVCNJq3qc" }
          ],
          skills: ["Vue Components", "Vue Router", "Vuex Store"]
        },
        {
          id: "angular",
          title: "Angular",
          description: "Learn Angular including modules, components, services, dependency injection, and more.",
          resources: [
            { title: "Angular Documentation", url: "https://angular.io/docs" },
            { title: "Angular Tutorial - Codevolution", url: "https://www.youtube.com/watch?v=0eWrpsCLMJQ&list=PLC3y8-rFHvwhBRAgFinJR8KHIrCdTkZcZ" }
          ],
          skills: ["TypeScript", "Angular Components", "RxJS"]
        }
      ]
    },
    {
      title: "3. Advanced Topics",
      nodes: [
        {
          id: "typescript",
          title: "TypeScript",
          description: "Learn TypeScript to add static typing to your JavaScript applications.",
          resources: [
            { title: "TypeScript Documentation", url: "https://www.typescriptlang.org/docs/" },
            { title: "TypeScript Course - The Net Ninja", url: "https://www.youtube.com/watch?v=2pZmKW9-I_k&list=PL4cUxeGkcC9gUgr39Q_yD6v-bSyMwKPUI" }
          ],
          skills: ["Static Typing", "Type Inference", "Interfaces & Types"]
        },
        {
          id: "testing",
          title: "Testing",
          description: "Learn testing methodologies and tools like Jest, React Testing Library, and Cypress.",
          resources: [
            { title: "Jest Documentation", url: "https://jestjs.io/docs/getting-started" },
            { title: "React Testing Library", url: "https://testing-library.com/docs/react-testing-library/intro/" }
          ],
          skills: ["Unit Testing", "Integration Testing", "E2E Testing"]
        },
        {
          id: "pwa",
          title: "Progressive Web Apps",
          description: "Learn to build PWAs with service workers, web manifest, and more.",
          resources: [
            { title: "PWA Documentation - web.dev", url: "https://web.dev/progressive-web-apps/" },
            { title: "PWA Tutorial - The Net Ninja", url: "https://www.youtube.com/watch?v=4XT23X0Fjfk&list=PL4cUxeGkcC9gTxqJBcDmoi5Q2pzDusSL7" }
          ],
          skills: ["Service Workers", "Offline Support", "Push Notifications"]
        }
      ]
    }
  ]
};

// Function that generates roadmap data
const generateRoadmap = async (topic) => {
  // For now, we'll just use the demo data since the API key isn't configured
  // In production, you'd uncomment the API call below and ensure your API key is set up

  /* 
  try {
    const response = await fetch('/api/generate-roadmap', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ topic }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate roadmap');
    }

    return await response.json();
  } catch (error) {
    console.error('Error generating roadmap:', error);
    throw error;
  }
  */
  
  // Using demo data for now
  return {
    ...FRONTEND_ROADMAP,
    title: `${topic.charAt(0).toUpperCase() + topic.slice(1)} Developer Roadmap`,
    description: `Complete path to becoming a modern ${topic} developer`,
  };
};

export default function Roadmap() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('explore');
  const [currentRoadmap, setCurrentRoadmap] = useState(null);
  const [selectedSection, setSelectedSection] = useState(0);
  const [activeNode, setActiveNode] = useState(null);  const [open, setOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  // List of popular search terms and roadmap topics
  const popularTopics = [
    { value: 'frontend', label: 'Frontend Development', icon: <LayoutIcon className="h-4 w-4 mr-2" /> },
    { value: 'backend', label: 'Backend Development', icon: <CodeIcon className="h-4 w-4 mr-2" /> },
    { value: 'fullstack', label: 'Full Stack Development', icon: <CodeIcon className="h-4 w-4 mr-2" /> },
    { value: 'ai', label: 'Artificial Intelligence', icon: <BrainIcon className="h-4 w-4 mr-2" /> },
    { value: 'machine-learning', label: 'Machine Learning', icon: <BrainIcon className="h-4 w-4 mr-2" /> },
    { value: 'devops', label: 'DevOps', icon: <CodeIcon className="h-4 w-4 mr-2" /> },
    { value: 'data-science', label: 'Data Science', icon: <BrainIcon className="h-4 w-4 mr-2" /> },
    { value: 'blockchain', label: 'Blockchain', icon: <CodeIcon className="h-4 w-4 mr-2" /> },
    { value: 'react', label: 'React.js', icon: <LayoutIcon className="h-4 w-4 mr-2" /> },
    { value: 'nextjs', label: 'Next.js', icon: <LayoutIcon className="h-4 w-4 mr-2" /> },
    { value: 'python', label: 'Python', icon: <CodeIcon className="h-4 w-4 mr-2" /> },
    { value: 'javascript', label: 'JavaScript', icon: <CodeIcon className="h-4 w-4 mr-2" /> }
  ];

  // Key command to open search dialog (Ctrl+K or Cmd+K)
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      toast.error("Please enter a topic to generate a roadmap");
      return;
    }
    
    setOpen(true);
    setIsGenerating(true);
    try {
      const roadmap = await generateRoadmap(searchTerm);
      setCurrentRoadmap(roadmap);
      setActiveTab('view');
      setSelectedSection(0);
      setActiveNode(roadmap.sections[0].nodes[0].id);
      
      toast.success(`Generated roadmap for ${searchTerm}`);
    } catch (error) {
      console.error("Failed to generate roadmap:", error);
      toast.error("Failed to generate roadmap. Please try again.");
    } finally {
      setIsGenerating(false);
      setOpen(false);
    }
  };  const handleRoadmapSelect = async (roadmapId) => {
    setOpen(true);
    setIsGenerating(true);
    try {
      // Use the specific roadmap ID to fetch the data
      const roadmap = await generateRoadmap(roadmapId);
      setCurrentRoadmap(roadmap);
      setActiveTab('view');
      setSelectedSection(0);
      
      toast.success(`Loaded roadmap for ${roadmap.title.split(" ")[0]}`);
      setActiveNode(roadmap.sections[0].nodes[0].id);
    } catch (error) {
      console.error("Failed to load roadmap:", error);
      toast.error("Failed to load roadmap. Please try again.");
    } finally {
      setIsGenerating(false);
      setOpen(false);
    }
  };
  
  const handleCommandSelect = async (value) => {
    setCommandOpen(false);
    setSearchTerm(value);
    
    // Simulate a form submission
    const event = { preventDefault: () => {} };
    await handleSearch(event);
  };
  
  return (
    <div className="container mx-auto px-4 py-12 max-w-7xl">
      <div className="text-center mb-12">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-4xl font-bold tracking-tight mb-3 text-white bg-clip-text"
        >
          Interactive Learning Roadmaps
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-xl text-muted-foreground max-w-2xl mx-auto mb-6"
        >
          Generate personalized learning paths or explore curated roadmaps to guide your career growth
        </motion.p>
        
        {/* Search button that opens command palette */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="max-w-md mx-auto"
        >
          <Button
            variant="outline"
            className="relative h-12 w-full justify-start text-muted-foreground px-4 border rounded-xl shadow-sm"
            onClick={() => setCommandOpen(true)}
          >
            <SearchIcon className="mr-2 h-4 w-4" />
            <span>Search for roadmaps (Press Ctrl+K)</span>
          </Button>
        </motion.div>
      </div>
      
      {/* Command Dialog for advanced search */}
      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Search for roadmaps or technologies..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            {popularTopics.map((topic) => (
              <CommandItem 
                key={topic.value}
                onSelect={() => handleCommandSelect(topic.value)}
                className="flex items-center cursor-pointer"
              >
                {topic.icon}
                <span>{topic.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Help">
            <CommandItem>
              <SearchIcon className="h-4 w-4 mr-2" />
              <span>Type to search roadmaps</span>
            </CommandItem>
            <CommandItem>
              <XIcon className="h-4 w-4 mr-2" />
              <span>Press ESC to close</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
      
      {/* Loading dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Generating Roadmap</DialogTitle>
            <DialogDescription>
              We're creating a personalized learning path for you...
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center py-6">
            <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          </div>
        </DialogContent>
      </Dialog>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full"> 
        {/* View Tab - Display the selected roadmap */}
        <TabsContent value="view">
          {currentRoadmap && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold">{currentRoadmap.title}</h2>
                  <p className="text-muted-foreground">{currentRoadmap.description}</p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => setActiveTab('explore')}
                >
                  Back to Roadmaps
                </Button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-10">
                {/* Sidebar with roadmap sections */}
                <div className="lg:col-span-3 space-y-6">
                  <div className="relative">
                    <ProgressLine className="absolute left-6 top-6 h-[calc(100%-50px)] -z-10" />
                    
                    {currentRoadmap.sections.map((section, index) => (
                      <FadeInContent
                        key={index}
                        delay={index * 0.15}
                        className="relative"
                      >
                        <div className="rounded-lg border bg-card shadow-sm">
                          <Button
                            variant={selectedSection === index ? "default" : "ghost"}
                            className={`w-full justify-start text-left p-4 rounded-t-lg rounded-b-none ${selectedSection === index ? 'bg-primary text-primary-foreground' : ''}`}
                            onClick={() => setSelectedSection(index)}
                          >
                            <span className="font-semibold">{section.title}</span>
                          </Button>
                          
                          {selectedSection === index && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              transition={{ duration: 0.3 }}
                              className="py-3 px-2 overflow-hidden"
                            >
                              <RoadmapNodeList
                                nodes={section.nodes}
                                activeNodeId={activeNode}
                                onNodeClick={(nodeId) => setActiveNode(nodeId)}
                                completedIds={[]} // In a real app, this would track user's progress
                              />
                            </motion.div>
                          )}
                        </div>
                      </FadeInContent>
                    ))}
                  </div>
                </div>
                
                {/* Main content area */}
                <div className="lg:col-span-9">
                  <Card className="border rounded-lg overflow-hidden bg-card shadow-md">
                    <CardHeader className="pb-3 border-b bg-muted/30">
                      <div className="flex justify-between items-center">
                        <div>
                          <CardTitle className="text-2xl bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
                            {currentRoadmap.sections[selectedSection].nodes.find(n => n.id === activeNode)?.title}
                          </CardTitle>
                          <CardDescription>
                            {currentRoadmap.sections[selectedSection].title}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="pt-6">
                      {currentRoadmap.sections[selectedSection].nodes.map(node => (
                        activeNode === node.id && (
                          <motion.div 
                            key={node.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                            className="space-y-6"
                          >
                            <div className="prose dark:prose-invert max-w-none">
                              <p>{node.description}</p>
                              
                              <div className="mt-6">
                                <h3 className="text-xl font-semibold mb-3">Required Skills</h3>
                                <div className="flex flex-wrap gap-2">
                                  {node.skills.map((skill, i) => (
                                    <span key={i} className="inline-flex items-center rounded-full bg-primary/10 text-primary px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-primary/20">
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            
                            <div className="mt-8">
                              <h3 className="text-xl font-semibold mb-4">Learning Resources</h3>
                              <div className="space-y-3">
                                {node.resources.map((resource, i) => (
                                  <a 
                                    key={i} 
                                    href={resource.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center p-4 rounded-md border hover:bg-accent transition-colors group hover:border-primary/50"
                                  >
                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mr-3 group-hover:bg-primary/20 transition-colors">
                                      <svg 
                                        xmlns="http://www.w3.org/2000/svg" 
                                        width="18" 
                                        height="18" 
                                        viewBox="0 0 24 24" 
                                        fill="none" 
                                        stroke="currentColor" 
                                        strokeWidth="2" 
                                        strokeLinecap="round" 
                                        strokeLinejoin="round" 
                                        className="text-primary"
                                      >
                                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                        <polyline points="15 3 21 3 21 9" />
                                        <line x1="10" y1="14" x2="21" y2="3" />
                                      </svg>
                                    </div>
                                    <div>
                                      <h4 className="font-medium group-hover:text-primary transition-colors">{resource.title}</h4>
                                    </div>
                                    <svg 
                                      xmlns="http://www.w3.org/2000/svg" 
                                      width="16" 
                                      height="16" 
                                      viewBox="0 0 24 24" 
                                      fill="none" 
                                      stroke="currentColor" 
                                      strokeWidth="2" 
                                      strokeLinecap="round" 
                                      strokeLinejoin="round" 
                                      className="text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      <path d="M5 12h14" />
                                      <path d="m12 5 7 7-7 7" />
                                    </svg>
                                  </a>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )
                      ))}
                    </CardContent>
                  </Card>                </div>
              </div>
            </div>
          )}
        </TabsContent>      </Tabs>
      <Toaster position="bottom-right" richColors />
    </div>
  );
}
