"use client"
import { useState } from 'react'
import { Card } from "@/components/ui/card"
import Link from "next/link";
import { motion } from "framer-motion";
import { DotBackground } from "@/components/ui/DotBackground";
import { Clock, Video, BookOpen, ExternalLink, ArrowLeft, BookMarked, Monitor } from "lucide-react";

const tabs = [
  { id: 'youtube', label: 'YouTube Resources', icon: <Video size={16} className="mr-2" /> },
  { id: 'paid', label: 'Paid Resources', icon: <BookMarked size={16} className="mr-2" /> },
  { id: 'practice', label: 'Practice Resources', icon: <Monitor size={16} className="mr-2" /> }
]

const videos = [
  {
    id: 'aQ92w2D_2GU',
    title: 'Speed Mathematics Session 1',
    duration: '2 hours',
    type: 'Live Session',
    url: 'https://www.youtube.com/live/aQ92w2D_2GU?si=-rkx1Ccg389iP50W',
    img: '/Course/image.png'
  },
  {
    id: 'tnc9ojITRg4',
    title: 'Speed Mathematics Session 2',
    duration: '1.5 hours',
    type: 'Tutorial',
    url: 'https://youtu.be/tnc9ojITRg4?si=XSyU67RftoxRee-d',
    img: '/Course/image2.png'
  },
  {
    id: 'aptitude3',
    title: 'Speed Mathematics Session 3',
    duration: '1.5 hours',
    type: 'Tutorial',
    url: 'https://youtu.be/tnc9ojITRg4?si=XSyU67RftoxRee-d',
    img: '/Course/image.png'
  },
   {
    id: 'aQ92w2D_2GU',
    title: 'Speed Mathematics Session 1',
    duration: '2 hours',
    type: 'Live Session',
    url: 'https://www.youtube.com/live/aQ92w2D_2GU?si=-rkx1Ccg389iP50W',
    img: '/Course/image.png'
  },
  {
    id: 'tnc9ojITRg4',
    title: 'Speed Mathematics Session 2',
    duration: '1.5 hours',
    type: 'Tutorial',
    url: 'https://youtu.be/tnc9ojITRg4?si=XSyU67RftoxRee-d',
    img: '/Course/image2.png'
  },
  {
    id: 'aptitude3',
    title: 'Speed Mathematics Session 3',
    duration: '1.5 hours',
    type: 'Tutorial',
    url: 'https://youtu.be/tnc9ojITRg4?si=XSyU67RftoxRee-d',
    img: '/Course/image.png'
  }
]

const paidResources = [
  {
    title: "IndiaBix Premium - Complete Aptitude Course",
    url: "https://www.indiabix.com/premium/",
    description: "Comprehensive aptitude training with thousands of practice questions and detailed solutions."
  },
  {
    title: "TestBook - Aptitude & Reasoning",
    url: "https://www.testbook.com/aptitude-reasoning",
    description: "Advanced aptitude and reasoning courses designed for competitive exams and placement tests."
  },
  {
    title: "GeeksforGeeks Placement Preparation",
    url: "https://www.geeksforgeeks.org/courses/placement-100",
    description: "Complete placement preparation package including aptitude, technical skills, and interview preparation."
  }
]

const practiceResources = [
  {
    title: "IndiaBix - Free Practice Tests",
    url: "https://www.indiabix.com/",
    description: "Large collection of free aptitude questions with explanations, categorized by topics and difficulty."
  },
  {
    title: "Practice Aptitude Tests",
    url: "https://www.practiceaptitudetests.com/",
    description: "Professional aptitude tests simulating the actual test environment with timed sessions and analytics."
  },
  {
    title: "Study Rankers - Aptitude Questions",
    url: "https://www.studyrankers.com/p/aptitude-questions-and-answers.html",
    description: "Well-organized aptitude questions with detailed step-by-step solutions and explanations."
  }
]

export default function AptitudePage() {
  const [activeTab, setActiveTab] = useState('youtube')

  const VideoCard = ({ video, index }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-gradient-to-b from-gray-800/80 to-gray-900/90 rounded-xl overflow-hidden shadow-lg hover:shadow-blue-900/20 hover:translate-y-[-5px] transition-all duration-300"
    >
      <div className="relative w-full group">
        <img 
          src={video.img}
          alt={video.title}
          className="w-full aspect-video object-cover transition-transform duration-300"
        />
      </div>
      <div className="p-5">
        <h3 className="text-lg font-semibold mb-2 text-white">{video.title}</h3>
        <div className="flex items-center text-sm text-gray-400 mb-4">
          <Clock className="w-4 h-4 mr-1" />
          <span>{video.duration}</span>
          <span className="mx-2">•</span>
          <Video className="w-4 h-4 mr-1" />
          <span>{video.type}</span>
        </div>
        <a 
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center w-full bg-blue-900 hover:bg-blue-700 text-white text-center py-3 px-4 rounded-lg transition-colors font-medium"
        >
          Watch Tutorial <ExternalLink size={16} className="ml-2" />
        </a>
      </div>
    </motion.div>
  )

  const ResourceCard = ({ resource, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.1 }}
      className="bg-gradient-to-b from-gray-800/80 to-gray-900/90 border-2 border-gray-800 rounded-xl p-6 hover:border-blue-500/30 transition-all duration-300"
    >
      <h3 className="text-xl font-semibold text-white mb-2">{resource.title}</h3>
      <p className="text-gray-400 mb-4">{resource.description}</p>
      <a 
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors font-medium"
      >
        Access Resource <ExternalLink size={16} className="ml-1" />
      </a>
    </motion.div>
  )

  const content = {
    youtube: (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-[1200px] mx-auto">
        {videos.map((video, index) => (
          <VideoCard key={video.id} video={video} index={index} />
        ))}
      </div>
    ),
    paid: (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {paidResources.map((resource, index) => (
          <ResourceCard key={index} resource={resource} index={index} />
        ))}
      </div>
    ),
    practice: (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {practiceResources.map((resource, index) => (
          <ResourceCard key={index} resource={resource} index={index} />
        ))}
      </div>
    )
  }

  return (
    <div className="relative -mt-5 min-h-screen w-full overflow-hidden bg-[#0A0A0A] flex flex-col items-center">
      <DotBackground className="absolute inset-0" />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-3xl opacity-20"></div>
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-3xl opacity-20"></div>
      
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-16 relative z-10">
        <div className="mb-8">
          <Link href="/resource-arena/interview-placement-prep">
            <motion.button 
              className="inline-flex items-center text-gray-400 hover:text-white transition-colors text-sm md:text-base group"
              whileHover={{ x: -4 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft className="w-5 h-5 mr-2 group-hover:mr-3 transition-all" />
              Back to Preparation Page
            </motion.button>
          </Link>
        </div>

        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text h-20 sm:h-20">
            Aptitude Preparation
          </h1>
          <p className="text-md sm:text-lg text-gray-400 max-w-2xl mx-auto mb-8">
            Accelerate your aptitude skills with our curated collection of top-quality learning resources
          </p>
        </motion.div>

        <motion.div 
          className="bg-gray-900/50 backdrop-blur-sm p-2 rounded-xl border border-gray-800 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center px-4 py-4 rounded-lg transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-blue-900 text-white shadow-lg'
                    : 'text-gray-400 hover:bg-gray-800/50'
                }`}
              >
                {tab.icon}
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div 
          className="mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          key={activeTab}
        >
          {content[activeTab]}
        </motion.div>
      </div>
    </div>
  )
}