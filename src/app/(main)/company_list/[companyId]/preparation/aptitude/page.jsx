"use client"
import { useState } from 'react'
import { Card } from "@/components/ui/card"
import Link from "next/link";

const tabs = [
  { id: 'youtube', label: 'YouTube Resources' },
  { id: 'paid', label: 'Paid Resources' },
  { id: 'practice', label: 'Practice Resources' }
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

export default function AptitudePage() {
  const [activeTab, setActiveTab] = useState('youtube')

  const VideoCard = ({ video }) => (
    <div className="bg-[#0A1625] rounded-sm overflow-hidden flex flex-col">
      <div className="w-full">
        <img 
          src={video.img}
          alt={video.title}
          className="w-full aspect-video object-cover"
        />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-2 text-white">{video.title}</h3>
        <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
          <span>Duration: {video.duration}</span>
          <span className="ml-2">• {video.type}</span>
        </div>
        <a 
          href={video.url}
          target="_blank"
          className="block w-full bg-blue-600 hover:bg-blue-700 text-white text-center py-3 px-4 rounded-lg transition-colors"
        >
          Watch Tutorial →
        </a>
      </div>
    </div>
  )

  const content = {
    youtube: (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-[1200px] mx-auto">
        {videos.map(video => (
          <div key={video.id} className="max-w-[320px] w-full mx-auto">
            <VideoCard video={video} />
          </div>
        ))}
      </div>
    ),
    paid: (
      <Card className="bg-[#0A1625] border-gray-800 p-6 mt-6">
        <ul className="space-y-4">
          <li>
            <a href="https://www.indiabix.com/premium/"
               target="_blank"
               className="flex items-center text-blue-400 hover:text-blue-300">
              • IndiaBix Premium - Complete Aptitude Course
            </a>
          </li>
          <li>
            <a href="https://www.testbook.com/aptitude-reasoning"
               target="_blank"
               className="flex items-center text-blue-400 hover:text-blue-300">
              • TestBook - Aptitude & Reasoning
            </a>
          </li>
          <li>
            <a href="https://www.geeksforgeeks.org/courses/placement-100"
               target="_blank"
               className="flex items-center text-blue-400 hover:text-blue-300">
              • GeeksforGeeks Placement Preparation
            </a>
          </li>
        </ul>
      </Card>
    ),
    practice: (
      <Card className="bg-[#0A1625] border-gray-800 p-6 mt-6">
        <ul className="space-y-4">
          <li>
            <a href="https://www.indiabix.com/"
               target="_blank"
               className="flex items-center text-blue-400 hover:text-blue-300">
              • IndiaBix - Free Practice Tests
            </a>
          </li>
          <li>
            <a href="https://www.practiceaptitudetests.com/"
               target="_blank"
               className="flex items-center text-blue-400 hover:text-blue-300">
              • Practice Aptitude Tests
            </a>
          </li>
          <li>
            <a href="https://www.studyrankers.com/p/aptitude-questions-and-answers.html"
               target="_blank"
               className="flex items-center text-blue-400 hover:text-blue-300">
              • Study Rankers - Aptitude Questions
            </a>
          </li>
        </ul>
      </Card>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <Link href="../preparation">
            <button className="inline-flex items-center text-gray-400 hover:text-white transition-colors text-sm md:text-base">
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to Preparation Page
            </button>
          </Link>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Aptitude Preparation</h1>
          <p className="text-gray-400">Your one-stop hub for learning and improving with the best resources.</p>
        </div>

        <div className="flex space-x-2 bg-[#0A1625]  p-1 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-4 py-3 rounded-lg transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-4">
          {content[activeTab]}
        </div>
      </div>
    </div>
  )
}