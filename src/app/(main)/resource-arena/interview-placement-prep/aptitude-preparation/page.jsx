"use client"
import { useState, useEffect } from 'react'
import { Card } from "@/components/ui/card"
import Link from "next/link";
import { motion } from "framer-motion";
import { DotBackground } from "@/components/ui/DotBackground";
import { Clock, Video, BookOpen, ExternalLink, ArrowLeft, BookMarked, Monitor, Filter } from "lucide-react";
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase'; // Adjust the import based on your project structure
import { Select, SelectItem, SelectTrigger, SelectContent, SelectValue } from "@/components/ui/select";

const tabs = [
  { id: 'youtube', label: 'YouTube Resources', icon: <Video size={16} className="mr-2" /> },
  { id: 'paid', label: 'Paid Resources', icon: <BookMarked size={16} className="mr-2" /> },
  { id: 'practice', label: 'Practice Resources', icon: <Monitor size={16} className="mr-2" /> }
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
  },
  {
  title: "GeeksforGeeks - Aptitude Questions",
  url: "https://www.geeksforgeeks.org/quantitative-aptitude/",
  description: "Comprehensive aptitude questions with explanations covering quantitative, logical, and verbal reasoning."
  },
  {
  title: "Freshersworld - Aptitude Questions",
  url: "https://www.freshersworld.com/online-test/aptitude-test-questions-and-answers",
  description: "Topic-wise aptitude tests for freshers with solutions aimed at campus placement preparation."
  },
  {
  title: "Testbook - Quantitative Aptitude",
  url: "https://testbook.com/aptitude",
  description: "Free quizzes, topic-wise tests, and study materials for aptitude and competitive exam prep."
 },
 {
  title: "Meritnotes - Aptitude Questions",
  url: "https://www.meritnotes.com/aptitude/aptitude-questions/1-104/",
  description: "Hundreds of categorized aptitude questions with detailed explanations for each answer."
 },
 {
  title: "Career Ride - Aptitude Practice",
  url: "https://www.careerride.com/aptitude-questions.aspx",
  description: "Practice aptitude questions with answers and explanations categorized by various topics."
 },
 {
  title: "Sanfoundry - Aptitude Questions and Answers",
  url: "https://www.sanfoundry.com/quantitative-aptitude-questions-answers/",
  description: "1000+ aptitude questions on different topics with detailed explanations for competitive exams."
 },
 {
  title: "Lofoya - Aptitude Test Questions",
  url: "https://www.lofoya.com/quantitative-aptitude/",
  description: "Free aptitude mock tests with real-time ranking, timer-based questions, and solutions."
 },
 {
  title: "Examveda - Aptitude MCQs",
  url: "https://www.examveda.com/quantitative-aptitude/practice-mcq-question-on-arithmetic-ability/",
  description: "Topic-wise multiple choice aptitude questions for SSC, Bank, and other exams with solutions."
 },
 {
  title: "TCYonline - Aptitude Tests",
  url: "https://www.tcyonline.com/tests/aptitude",
  description: "Timed aptitude tests with performance analytics and benchmarking features for free."
 }
]

export default function AptitudePage() {
  const [activeTab, setActiveTab] = useState('youtube');
  const [fetchedYoutubeVideos, setFetchedYoutubeVideos] = useState([]); // Renamed for clarity
  const [loadingYoutubeVideos, setLoadingYoutubeVideos] = useState(true); // Renamed for clarity
  const [fetchedPaidResources, setFetchedPaidResources] = useState([]); // New state for paid resources
  const [loadingPaidResources, setLoadingPaidResources] = useState(true); // New state for paid resources
  const [selectedSubCategory, setSelectedSubCategory] = useState('All');

  // Fetch YouTube videos from Firebase on component mount
  useEffect(() => {
    const fetchYoutubeVideos = async () => { // Renamed function
      try {
        setLoadingYoutubeVideos(true); // Use renamed state
        // Create a query to get documents from 'youtube-resources' where category is 'Aptitude'
        const q = query(collection(db, 'youtube-resources'), where('category', '==', 'Aptitude'));
        const querySnapshot = await getDocs(q);
        
        const videosData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setFetchedYoutubeVideos(videosData); // Use renamed state
      } catch (error) {
        console.error("Error fetching YouTube videos:", error); // Updated log message
        // Optionally show an error message to the user, e.g., using toast
      } finally {
        setLoadingYoutubeVideos(false); // Use renamed state
      }
    };

    fetchYoutubeVideos(); // Call renamed function
  }, []);

  // Fetch Paid Resources from Firebase on component mount
  useEffect(() => {
    const fetchPaidResources = async () => {
      try {
        setLoadingPaidResources(true); // Use new state
        // Create a query to get documents from 'paid-resources' where category is 'Aptitude'
        const q = query(collection(db, 'paid-resources'), where('category', '==', 'Aptitude'));
        const querySnapshot = await getDocs(q);
        
        const resourcesData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setFetchedPaidResources(resourcesData); // Use new state
      } catch (error) {
        console.error("Error fetching Paid Resources:", error); // Updated log message
        // Optionally show an error message to the user, e.g., using toast
      } finally {
        setLoadingPaidResources(false); // Use new state
      }
    };

    fetchPaidResources(); // Call new function
  }, []); // Empty dependency array means this effect runs only once on mount

  // Filter YouTube videos based on selected subcategory
  const filteredYoutubeVideos = selectedSubCategory === 'All'
    ? fetchedYoutubeVideos // Use renamed state
    : fetchedYoutubeVideos.filter(video => video.subcategory === selectedSubCategory);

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
        {video.subcategory && ( // Display subcategory if available
          <div className="absolute top-2 right-2 bg-blue-900/90 text-white text-xs px-2 py-1 rounded-full">
            {video.subcategory}
          </div>
        )}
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
  );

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
  );

  const content = {
    youtube: (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-[1200px] mx-auto">
        {loadingYoutubeVideos ? ( // Use renamed state
          <p className="text-center text-gray-400 col-span-full">Loading videos...</p>
        ) : filteredYoutubeVideos.length === 0 ? ( // Use renamed state
          <p className="text-center text-gray-400 col-span-full">No {selectedSubCategory !== 'All' ? `${selectedSubCategory} ` : 'Aptitude'} videos found.</p>
        ) : (
          filteredYoutubeVideos.map((video, index) => ( // Use renamed state
            <VideoCard key={video.id || index} video={video} index={index} />
          ))
        )}
      </div>
    ),
    paid: (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {loadingPaidResources ? ( // Use new state
          <p className="text-center text-gray-400 col-span-full">Loading paid resources...</p> // Updated loading message
        ) : fetchedPaidResources.length === 0 ? ( // Use new state
          <p className="text-center text-gray-400 col-span-full">No Aptitude paid resources found.</p> // Updated empty message
        ) : (
          fetchedPaidResources.map((resource, index) => ( // Use new state
            <ResourceCard key={resource.id || index} resource={resource} index={index} />
          ))
        )}
      </div>
    ),
    practice: (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {practiceResources.map((resource, index) => (
          <ResourceCard key={index} resource={resource} index={index} />
        ))}
      </div>
    ),
  };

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

        {activeTab === 'youtube' && (
          <motion.div 
            className="mb-8 flex items-center justify-end"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center bg-gray-900/70 rounded-lg p-2 border border-gray-800">
              <Filter size={16} className="text-gray-400 mr-2" />
              <Select
                value={selectedSubCategory}
                onValueChange={(value) => setSelectedSubCategory(value)}
              >
                <SelectTrigger className="border-0 bg-transparent focus:ring-0 shadow-none text-gray-200 w-48 h-8">
                  <SelectValue placeholder="Select Subcategory" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-700">
                  <SelectItem value="All">All Subcategories</SelectItem>
                  <SelectItem value="Quantitive">Quantitative</SelectItem>
                  <SelectItem value="Logical Reasoning">Logical Reasoning</SelectItem>
                  <SelectItem value="Verbal Ability/English">Verbal Ability/English</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </motion.div>
        )}

        <motion.div 
          className="mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          key={activeTab + selectedSubCategory}
        >
          {content[activeTab]}
        </motion.div>
      </div>
    </div>
  );
}