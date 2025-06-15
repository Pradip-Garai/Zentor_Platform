"use client"

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { 
  Search, 
  Youtube, 
  Book, 
  Code, 
  FileText, 
  Clock, 
  Eye, 
  ExternalLink,
  CheckCircle,
  Filter,
  Layers,
  Calendar
} from 'lucide-react'
import { DotBackground } from '@/components/ui/DotBackground'

// Sample data (from original file)
const youtubeResources = [
  {
    id: 1,
    title: "Data Structures & Algorithms Full Course",
    creator: "freeCodeCamp.org",
    thumbnail: "https://i.ytimg.com/vi/RBSGKlAvoiM/maxresdefault.jpg",
    duration: "8 hours",
    views: "2.4M views",
    link: "https://www.youtube.com/watch?v=RBSGKlAvoiM",
    category: "DSA",
    description: "A complete tutorial on data structures and algorithms for beginners. Covers arrays, linked lists, trees, sorting, and more."
  },
  {
    id: 2,
    title: "System Design Interview – Complete Guide",
    creator: "Tech Dummies",
    thumbnail: "https://i.ytimg.com/vi/bUHFg8CZFws/maxresdefault.jpg",
    duration: "4 hours",
    views: "1.8M views",
    link: "https://www.youtube.com/watch?v=bUHFg8CZFws",
    category: "System Design",
    description: "Learn how to tackle system design interview questions with step-by-step explanations of distributed systems and architecture."
  },
  {
    id: 3,
    title: "JavaScript Crash Course For Beginners",
    creator: "Traversy Media",
    thumbnail: "https://i.ytimg.com/vi/hdI2bqOjy3c/maxresdefault.jpg",
    duration: "1.5 hours",
    views: "3.2M views",
    link: "https://www.youtube.com/watch?v=hdI2bqOjy3c",
    category: "Frontend",
    description: "Quick and comprehensive introduction to JavaScript for beginners. Perfect for those preparing for frontend interviews."
  },
  {
    id: 4,
    title: "Complete SQL Mastery",
    creator: "Programming with Mosh",
    thumbnail: "https://i.ytimg.com/vi/7S_tz1z_5bA/maxresdefault.jpg",
    duration: "3 hours",
    views: "1.5M views",
    link: "https://www.youtube.com/watch?v=7S_tz1z_5bA",
    category: "Database",
    description: "Master SQL with practical examples and exercises. Learn complex queries and database optimization techniques."
  },
  {
    id: 5,
    title: "Dynamic Programming - Learn to Solve Algorithmic Problems",
    creator: "Andrei Neagoie",
    thumbnail: "https://i.ytimg.com/vi/oBt53YbR9Kk/maxresdefault.jpg",
    duration: "5 hours",
    views: "980K views",
    link: "https://www.youtube.com/watch?v=oBt53YbR9Kk",
    category: "DSA",
    description: "Deep dive into dynamic programming with step-by-step solutions to common interview problems."
  },
];

const freeCourses = [
  {
    id: 1,
    title: "The Complete Web Developer in 2023",
    platform: "Udemy",
    instructor: "Andrei Neagoie",
    rating: 4.8,
    students: "240,000+",
    link: "https://www.udemy.com/course/the-complete-web-developer-zero-to-mastery/",
    thumbnail: "https://img-c.udemycdn.com/course/480x270/1430746_2f43_10.jpg",
    category: "Frontend",
    description: "Learn to code and become a web developer with HTML, CSS, Javascript, React, Node and more!"
  },
];

const practiceResources = [
  {
    id: 1,
    title: "LeetCode",
    description: "Practice coding problems from easy to hard with over 2,000 questions sorted by patterns and companies.",
    url: "https://leetcode.com",
    type: "Practice Platform",
    features: ["2000+ problems", "Company-specific questions", "Weekly contests", "Discussion forums"]
  },
  {
    id: 2,
    title: "HackerRank",
    description: "Solve challenges in different domains of computer science and compete in contests.",
    url: "https://www.hackerrank.com",
    type: "Competitive Coding",
    features: ["Domain-specific problems", "Interview preparation kits", "Certifications", "Company challenges"]
  },
  {
    id: 3,
    title: "AlgoExpert",
    description: "Platform specialized for coding interview preparation with 160+ hand-picked questions.",
    url: "https://www.algoexpert.io",
    type: "Interview Prep",
    features: ["160+ curated problems", "Video explanations", "System design topics", "Mock interviews"]
  },
  {
    id: 4,
    title: "Codewars",
    description: "Master coding through challenges called 'kata' with community-created problems.",
    url: "https://www.codewars.com",
    type: "Coding Practice",
    features: ["Community-driven", "Progress tracking", "Multiple languages", "Achievement system"]
  }
];

const cheatSheets = [
  {
    id: 1,
    title: "Big-O Cheat Sheet",
    description: "Complete reference for time and space complexity of common algorithms and data structures.",
    url: "https://www.bigocheatsheet.com/",
    type: "Reference",
    category: "DSA"
  },
  {
    id: 2,
    title: "JavaScript Array Explorer",
    description: "Find the array method you need without digging through the docs.",
    url: "https://arrayexplorer.netlify.app/",
    type: "Interactive Tool",
    category: "JavaScript"
  },
  {
    id: 3,
    title: "JavaScript Visualizer",
    description: "Visualize JavaScript code execution to understand closures, scopes, and the event loop.",
    url: "https://www.jsv9000.app/",
    type: "Interactive Tool",
    category: "JavaScript"
  },
  {
    id: 4,
    title: "CSS Grid Garden",
    description: "Learn CSS grid layout through an interactive game where you grow your carrot garden.",
    url: "https://cssgridgarden.com/",
    type: "Interactive Game",
    category: "CSS"
  },
];

function ResourcePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);

  const categories = ['All', 'DSA', 'System Design', 'Frontend', 'Backend', 'Database', 'JavaScript', 'CSS'];

  const filterResources = (resources) => {
    if (selectedCategory === 'All' && !searchTerm) return resources;
    
    return resources.filter(resource => {
      const matchesCategory = selectedCategory === 'All' || 
        (resource.category && resource.category === selectedCategory);
      const matchesSearch = !searchTerm || 
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (resource.description && resource.description.toLowerCase().includes(searchTerm.toLowerCase()));
      
      return matchesCategory && matchesSearch;
    });
  };
  
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };
  
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    
    return () => {
      document.documentElement.style.scrollBehavior = '';
    };
  }, []);

  const renderCategoryBadge = (category) => (
    <Badge 
      key={category}
      variant={selectedCategory === category ? "default" : "outline"}
      className={`
        cursor-pointer hover:bg-primary/20 transition-all px-3 py-1
        ${selectedCategory === category ? 'bg-primary text-primary-foreground' : 'bg-background hover:text-primary border-primary/20'}
      `}
      onClick={() => setSelectedCategory(category)}
    >
      {category}
    </Badge>
  );

  return (
    <div className="min-h-screen relative overflow-hidden">
      <DotBackground />
      <div className="container mx-auto px-4 py-12 relative z-10 max-w-7xl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center max-w-3xl mx-auto"
        >
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 h-20">
            Free Learning Resources
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Access a curated collection of high-quality free resources to help you prepare for technical interviews and boost your skills.
          </p>
        </motion.div>
        <div className="bg-card/40 backdrop-blur-sm border rounded-lg p-6 mb-10 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-grow w-full">
              <Input
                className="pl-10 pr-4 py-6 border-muted/30 focus-visible:ring-2 focus-visible:ring-primary/30 transition-all"
                placeholder="Search resources by name, description, or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>
            
            <div className="flex items-center gap-2 min-w-[220px] w-full md:w-auto">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select 
                className="w-full h-10 px-3 py-2 rounded-md border border-input bg-transparent hover:bg-accent/10 focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map(category => (
                  <option key={category} className='bg-card' value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <Tabs defaultValue="youtube" className="w-full">
          <TabsList className="mb-8 gap-3 grid grid-cols-2 sm:grid-cols-4 h-full">
            <TabsTrigger value="youtube" className="flex items-center gap-2 text-base py-3">
              <Youtube className="h-4 w-4" /> YouTube Tutorials
            </TabsTrigger>
            <TabsTrigger value="courses" className="flex items-center gap-2 text-base py-3">
              <Book className="h-4 w-4" /> Free Courses
            </TabsTrigger>
            <TabsTrigger value="practice" className="flex items-center gap-2 text-base py-3">
              <Code className="h-4 w-4" /> Practice Platforms
            </TabsTrigger>
            <TabsTrigger value="other" className="flex items-center gap-2 text-base py-3">
              <FileText className="h-4 w-4" /> Tools & References
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="youtube">
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filterResources(youtubeResources).map(resource => (
                <motion.div key={resource.id} variants={itemVariants}>
                  <Card className="overflow-hidden flex flex-col h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <div className="relative -mt-7 w-full aspect-video overflow-hidden">
                      <Image 
                        src={resource.thumbnail} 
                        alt={resource.title}
                        fill
                        className="object-cover transition-transform "
                        unoptimized
                      />
                      <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                        {resource.category}
                      </div>
                      <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs flex items-center">
                        <Clock className="h-3 w-3 mr-1" /> {resource.duration}
                      </div>
                    </div>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg font-bold line-clamp-2">{resource.title}</CardTitle>
                      </div>
                      <CardDescription className="flex justify-between items-center">
                        <span className="text-sm font-medium">{resource.creator}</span>
                        <span className="text-xs text-muted-foreground flex items-center">
                          <Eye className="h-3 w-3 mr-1" /> {resource.views}
                        </span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0 pb-4 flex-grow">
                      <p className="text-muted-foreground text-sm line-clamp-2">
                        {resource.description}
                      </p>
                    </CardContent>
                    <CardFooter>
                      <Link 
                        href={resource.link} 
                        target="_blank"
                        className="w-full bg-primary/10 hover:bg-primary/20 text-primary font-medium text-center py-2 rounded-md transition-colors flex items-center justify-center"
                      >
                        Watch Tutorial <ExternalLink className="h-4 w-4 ml-2" />
                      </Link>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>
          
          <TabsContent value="courses">
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filterResources(freeCourses).map(course => (
                <motion.div key={course.id} variants={itemVariants}>
                  <Card className="overflow-hidden flex flex-col h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <div className="relative -mt-6 w-full pb-[56.25%] overflow-hidden">
                      <Image 
                        src={course.thumbnail}
                        alt={course.title}
                        fill
                        className="object-cover transition-transform"
                        unoptimized
                      />
                      <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                        {course.platform}
                      </div>
                    </div>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="bg-primary/10 border-primary/20 text-primary">
                          {course.category}
                        </Badge>
                        <div className="flex items-center text-amber-500 font-medium">
                          ★ {course.rating}
                        </div>
                      </div>
                      <CardTitle className="text-lg font-bold mt-2 line-clamp-2">{course.title}</CardTitle>
                      <CardDescription className="flex items-center text-sm">
                        <Calendar className="h-3.5 w-3.5 mr-1 text-muted-foreground/70" /> {course.instructor}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0 pb-4 flex-grow">
                      <p className="text-muted-foreground text-sm line-clamp-2">
                        {course.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        <span className="font-semibold">{course.students}</span> students enrolled
                      </p>
                    </CardContent>
                    <CardFooter>
                      <Link 
                        href={course.link} 
                        target="_blank"
                        className="w-full bg-primary/10 hover:bg-primary/20 text-primary font-medium text-center py-2 rounded-md transition-colors flex items-center justify-center"
                      >
                        Enroll for Free <ExternalLink className="h-4 w-4 ml-2" />
                      </Link>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>
          
          {/* Practice platforms */}
          <TabsContent value="practice">
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {practiceResources.map(platform => (
                <motion.div key={platform.id} variants={itemVariants}>
                  <Card className="bg-gradient-to-br from-card/50 to-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden border-muted/30">
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <Badge className="mb-2 bg-primary/10 hover:bg-primary/20 text-primary border-none">
                          {platform.type}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl">{platform.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-6">
                        {platform.description}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {platform.features.map((feature, idx) => (
                          <div key={idx} className="flex items-center">
                            <CheckCircle className="h-4 w-4 mr-2 text-primary" />
                            <span className="text-sm">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Link 
                        href={platform.url} 
                        target="_blank" 
                        className="w-full bg-primary/10 hover:bg-primary/20 text-primary text-center py-2 rounded-md transition-colors font-medium flex items-center justify-center"
                      >
                        Start Practicing 
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </Link>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>
          
          <TabsContent value="other">
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {cheatSheets.map(resource => (
                <motion.div key={resource.id} variants={itemVariants}>
                  <Card className="overflow-hidden h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-muted/30">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-center">
                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 mb-2">
                          {resource.type}
                        </Badge>
                        <Badge variant="secondary" className="bg-muted/50">
                          {resource.category}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{resource.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="pb-2 flex-grow">
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {resource.description}
                      </p>
                    </CardContent>
                    <CardFooter className="pt-2">
                      <Link 
                        href={resource.url} 
                        target="_blank" 
                        className="w-full text-center border border-primary/20 hover:bg-primary/10 text-primary py-2 rounded-md transition-colors text-sm font-medium flex items-center justify-center"
                      >
                        Access Resource <ExternalLink className="h-4 w-4 ml-2" />
                      </Link>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default ResourcePage;
