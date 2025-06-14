"use client"

import React, { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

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
    title: "title",
    platform: "Udemy",
    instructor: "instractor",
    rating: 4.8,
    students: "no.",
    link: "/link",
    thumbnail: "https://i.ytimg.com/vi/oBt53YbR9Kk/maxresdefault.jpg",
    category: "Backend",
    description: "descripondfa adf asdfas dasfasf asdfas fd afd adfa dfaf das fdsafadf sa"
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
    description: "Practice coding challenges, prepare for interviews, and improve your problem-solving skills with real-world problems.",
    url: "https://www.hackerrank.com",
    type: "Practice Platform",
    features: ["Multiple languages", "Interview preparation kit", "Certification", "Company challenges"]
  },
  {
    id: 3,
    title: "Codeforces",
    description: "Participate in competitive programming contests and solve algorithmic challenges of varying difficulty.",
    url: "https://codeforces.com",
    type: "Contest Platform",
    features: ["Regular contests", "Problem ratings", "Global ranking", "Educational rounds"]
  },
  {
    id: 4,
    title: "InterviewBit",
    description: "Prepare for tech interviews with a structured approach to data structures, algorithms, and system design.",
    url: "https://www.interviewbit.com",
    type: "Interview Prep",
    features: ["Company-wise preparation", "Mock interviews", "Hiring challenges", "Personalized roadmap"]
  },
];

const cheatSheets = [
  {
    id: 1,
    title: "Big-O Cheat Sheet",
    description: "Comprehensive guide to time and space complexity analysis of common algorithms and data structures.",
    url: "https://www.bigocheatsheet.com/",
    type: "Reference",
    category: "DSA"
  },
  {
    id: 2,
    title: "System Design Primer",
    description: "GitHub repository with everything you need to know about system design concepts and examples.",
    url: "https://github.com/donnemartin/system-design-primer",
    type: "GitHub Repo",
    category: "System Design"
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

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Free Learning Resources</h1>
        <p className="text-muted-foreground">
          Access a curated collection of high-quality free resources to help you prepare for technical interviews and boost your skills.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-grow">
          <input
            type="text"
            placeholder="Search resources..."
            className="w-full h-10 pl-10 pr-4 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <svg 
            className="absolute left-3 top-3 h-4 w-4 text-muted-foreground"
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        
        <select 
          className="h-10 px-3 py-2 rounded-md border bg-background"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          {categories.map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

      <Tabs defaultValue="youtube" className="w-full sm:items-start items-center ">
        <TabsList className="mb-7 gap-3 grid grid-cols-2 sm:grid-cols-4 h-full">
          <TabsTrigger value="youtube">YouTube Tutorials</TabsTrigger>
          <TabsTrigger value="courses">Free Courses</TabsTrigger>
          <TabsTrigger value="practice">Practice Platforms</TabsTrigger>
          <TabsTrigger value="other">Cheat Sheets & Tools</TabsTrigger>
        </TabsList>
        
        <TabsContent value="youtube">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filterResources(youtubeResources).map(resource => (
              <Card key={resource.id} className="overflow-hidden flex flex-col">
                <div className="relative w-full -mt-6 aspect-video overflow-hidden">
                  <div className="relative w-full h-full">
                    <Image 
                      src={resource.thumbnail} 
                      alt={resource.title}
                      fill
                      className="object-cover transition-transform hover:scale-105"
                      unoptimized
                    />
                    <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                      {resource.duration}
                    </div>
                  </div>
                </div>
                <CardHeader >
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg font-bold line-clamp-2">{resource.title}</CardTitle>
                  </div>
                  <CardDescription className="flex justify-between">
                    <span>{resource.creator}</span>
                    <span>{resource.views}</span>
                  </CardDescription>
                </CardHeader>
                <div className='border-b-1 -mb-3 border-gray-500 w-[90%] items-center mx-auto'></div>
                <CardContent className="flex-grow">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {resource.description}
                  </p>
                </CardContent>
                <CardFooter className="">
                  <Link 
                    href={resource.link} 
                    target="_blank" 
                    className="w-full bg-red-600 hover:bg-red-700 text-white text-center py-2 rounded-md transition-colors"
                  >
                    Watch on YouTube
                  </Link>
                </CardFooter>
              </Card>
            ))}
            
            {filterResources(youtubeResources).length === 0 && (
              <div className="col-span-full text-center py-10">
                <p className="text-muted-foreground">No resources found matching your criteria.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="courses">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filterResources(freeCourses).map(course => (
              <Card key={course.id} className="overflow-hidden flex flex-col">
                <div className="relative w-full aspect-video overflow-hidden">
                  <div className="relative w-full h-full">
                    <Image 
                      src={course.thumbnail} 
                      alt={course.title}
                      fill
                      className="object-cover transition-transform hover:scale-105"
                      unoptimized
                    />
                    <div className="absolute top-2 left-2 bg-primary text-white px-2 py-1 rounded text-xs font-bold">
                      FREE
                    </div>
                    <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                      {course.platform}
                    </div>
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-bold line-clamp-2">{course.title}</CardTitle>
                  <CardDescription className="flex justify-between">
                    <span>{course.instructor}</span>
                    <span className="flex items-center">
                      <svg className="h-4 w-4 mr-1 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118l-2.8-2.034c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      {course.rating} ({course.students} students)
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="pb-2 flex-grow">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {course.description}
                  </p>
                </CardContent>
                <CardFooter className="pt-2">
                  <Link 
                    href={course.link} 
                    target="_blank" 
                    className="w-full bg-primary hover:bg-primary/90 text-white text-center py-2 rounded-md transition-colors"
                  >
                    Enroll for Free
                  </Link>
                </CardFooter>
              </Card>
            ))}
            
            {filterResources(freeCourses).length === 0 && (
              <div className="col-span-full text-center py-10">
                <p className="text-muted-foreground">No courses found matching your criteria.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="practice">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {practiceResources.map(platform => (
              <Card key={platform.id} className="overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-xl">{platform.title}</CardTitle>
                  <CardDescription>{platform.type}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {platform.description}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {platform.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center">
                        <svg className="h-4 w-4 mr-2 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Link 
                    href={platform.url} 
                    target="_blank" 
                    className="w-full bg-primary/10 hover:bg-primary/20 text-primary text-center py-2 rounded-md transition-colors"
                  >
                    Start Practicing
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="other">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cheatSheets.map(resource => (
              <Card key={resource.id} className="overflow-hidden">
                <CardHeader>
                  <div className="text-xs font-medium text-primary mb-1">{resource.type}</div>
                  <CardTitle className="text-lg">{resource.title}</CardTitle>
                  <CardDescription>{resource.category}</CardDescription>
                </CardHeader>
                <CardContent className="pb-2">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {resource.description}
                  </p>
                </CardContent>
                <CardFooter className="pt-2">
                  <Link 
                    href={resource.url} 
                    target="_blank" 
                    className="w-full text-center border border-primary/20 hover:bg-primary/10 text-primary py-2 rounded-md transition-colors text-sm"
                  >
                    Access Resource
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
      
      <div className="mt-12 rounded-lg bg-muted p-6">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div>
            <h3 className="text-xl font-bold mb-2">Contribute Your Favorite Resources</h3>
            <p className="text-muted-foreground mb-4 md:mb-0">
              Found a great free resource that helped you? Share it with the community!
            </p>
          </div>
          <button className="bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors">
            Submit Resource
          </button>
        </div>
      </div>
    </div>
  )
}

export default ResourcePage