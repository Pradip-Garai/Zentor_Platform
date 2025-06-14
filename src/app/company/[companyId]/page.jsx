"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

// Function to normalize company IDs
const normalizeCompanyId = (id) => {
  return id.toLowerCase().replace(/\s+/g, '-');
};

// Company data - in a real app, this would come from a database
const companyDetails = {
  'hcl': {
    name: "HCL",
    logo: "/companies_Logo/hcl.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Online Assessment",
          "Round 2: Technical Interview",
          "Round 3: HR Interview"
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Data Structures & Algorithms",
          "Core Programming Concepts",
          "Database Management",
          "Operating Systems",
          "Computer Networks",
          "Aptitude & Reasoning"
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% or 6 CGPA throughout academics",
          "No active backlogs",
          "Gap year: Maximum 2 years"
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www.hcltech.com/careers",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'paypal': {
    name: "PAYPAL",
    logo: "/companies_Logo/paypala.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Online Assessment",
          "Round 2: Technical Interview",
          "Round 3: HR Interview"
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Data Structures & Algorithms",
          "Core Programming Concepts",
          "Database Management",
          "Operating Systems",
          "Computer Networks",
          "Aptitude & Reasoning"
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% or 6 CGPA throughout academics",
          "No active backlogs",
          "Gap year: Maximum 2 years"
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www.paypal.com/careers",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'cognizant': {
    name: "COGNIZANT",
    logo: "/companies_Logo/Cognizant.webp",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: GenC Next Coding Assessment",
          "Round 2: Technical Interview",
          "Round 3: GenC HR Discussion"
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Programming Fundamentals",
          "Data Structures",
          "Algorithms",
          "DBMS",
          "Computer Networks",
          "Quantitative Aptitude"
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% or 6 CGPA throughout academics",
          "No active backlogs",
          "Maximum 2 years gap in education"
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://careers.cognizant.com",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'microsoft': {
    name: "MICROSOFT",
    logo: "/companies_Logo/microsoft.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Online Assessment",
          "Round 2: Technical Interview 1",
          "Round 3: Technical Interview 2",
          "Round 4: System Design Discussion",
          "Round 5: HR Discussion"
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Data Structures & Algorithms",
          "Problem Solving",
          "System Design",
          "Operating Systems",
          "Database Concepts",
          "Programming Languages"
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "70% or 7 CGPA throughout academics",
          "Strong problem-solving skills",
          "No active backlogs"
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://careers.microsoft.com",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'lti-mindtree': {
    name: "LTI MINDTREE",
    logo: "/companies_Logo/ltimindtree.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Aptitude Test",
          "Round 2: Coding Assessment",
          "Round 3: Technical Interview",
          "Round 4: HR Interview"
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Programming Fundamentals",
          "Data Structures",
          "Algorithms",
          "Database Concepts",
          "Operating Systems",
          "Quantitative Aptitude"
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% or 6 CGPA throughout academics",
          "No active backlogs",
          "Maximum 2 years gap in education"
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www.ltimindtree.com/careers",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'tech-mahindra': {
    name: "TECH MAHINDRA",
    logo: "/companies_Logo/tech-mahindra.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Online Assessment",
          "Round 2: Technical Interview",
          "Round 3: HR Interview"
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Programming Languages",
          "Data Structures",
          "Algorithms",
          "DBMS",
          "Computer Networks",
          "Aptitude & Reasoning"
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% or 6 CGPA throughout academics",
          "No active backlogs",
          "Maximum 2 years gap in education"
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://careers.techmahindra.com",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'wipro': {
    name: "WIPRO",
    logo: "/companies_Logo/wipro.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        isPrep: false,
        content: [
          "Round 1: Online Assessment (Aptitude & Technical)",
          "Round 2: Technical Interview",
          "Round 3: Technical Manager Round",
          "Round 4: HR Interview",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Quantitative Aptitude",
          "Logical Reasoning",
          "Programming Concepts",
          "Data Structures",
          "DBMS & SQL",
          "Operating Systems",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% or 6 CGPA throughout academics",
          "No active backlogs",
          "Gap year: Maximum 2 years",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://careers.wipro.com",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'capgemini': {
    name: "CAPGEMINI",
    logo: "/companies_Logo/Capgemini.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Online Assessment",
          "Round 2: Technical MCQ",
          "Round 3: Programming Test",
          "Round 4: Technical Interview",
          "Round 5: HR Interview",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Quantitative Aptitude",
          "Logical Reasoning",
          "English Proficiency",
          "Programming Fundamentals",
          "Data Structures & Algorithms",
          "OOPS Concepts",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% or 6 CGPA throughout academics",
          "No active backlogs",
          "Maximum 2 years gap in education",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www.capgemini.com/careers",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'deloitte': {
    name: "DELOITTE",
    logo: "/companies_Logo/deloitte.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Online Assessment",
          "Round 2: Group Discussion",
          "Round 3: Technical Interview",
          "Round 4: HR Interview",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Quantitative Aptitude",
          "Verbal Ability",
          "Logical Reasoning",
          "Technical Knowledge",
          "Current Affairs",
          "Case Study Analysis",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% or 6 CGPA throughout academics",
          "No active backlogs",
          "Strong communication skills",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www2.deloitte.com/careers",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'accenture': {
    name: "ACCENTURE",
    logo: "/companies_Logo/accenture.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Coding Assessment",
          "Round 2: Technical MCQ",
          "Round 3: Communication Assessment",
          "Round 4: Technical Interview",
          "Round 5: HR Interview",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Data Structures & Algorithms",
          "Programming Fundamentals",
          "Object-Oriented Programming",
          "Coding Best Practices",
          "Communication Skills",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% or 6 CGPA throughout academics",
          "Maximum 2 years gap in education",
          "No active backlogs",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www.accenture.com/careers",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'amazon': {
    name: "AMAZON",
    logo: "/companies_Logo/amazon.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Online Assessment (OA1) - Coding",
          "Round 2: Online Assessment (OA2) - Workstyles",
          "Round 3: Online Assessment (OA3) - Logical & Problem Solving",
          "Round 4: Technical Interviews (3-4 rounds)",
          "Round 5: Bar Raiser Interview",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Data Structures & Algorithms",
          "System Design",
          "Object-Oriented Design",
          "Leadership Principles",
          "Problem Solving & Optimization",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "65% or 6.5 CGPA throughout academics",
          "Strong problem-solving skills",
          "No active backlogs",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www.amazon.jobs",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'tcs': {
    name: "TCS",
    logo: "/companies_Logo/tcs.png",
    sections: {
      rounds: {
        title: "NQT ROUNDS",
        content: [
          "Round 1: TCS NQT (Aptitude & Programming)",
          "Round 2: Technical Interview",
          "Round 3: Managerial Round",
          "Round 4: HR Interview",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Quantitative Aptitude",
          "Logical Reasoning",
          "Verbal Ability",
          "Programming Concepts",
          "Technical Knowledge",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% throughout academics",
          "No active backlogs",
          "Gap year: Maximum 2 years",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www.tcs.com/careers",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'infosys': {
    name: "INFOSYS",
    logo: "/companies_Logo/infosys.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: InfyTQ Assessment",
          "Round 2: HackWithInfy (Programming)",
          "Round 3: Technical Interview",
          "Round 4: HR Interview",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Quantitative Aptitude",
          "Logical Reasoning",
          "Programming Fundamentals",
          "Data Structures & Algorithms",
          "Object-Oriented Programming",
          "Database Management",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% or 6.0 CGPA throughout academics",
          "No active backlogs",
          "Maximum gap of 2 years in education",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www.infosys.com/careers/",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'techmahindra': {
    name: "TECH MAHINDRA",
    logo: "/companies_Logo/techmahindra.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Online Aptitude Test",
          "Round 2: Coding Test",
          "Round 3: Technical Interview",
          "Round 4: HR Interview",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Quantitative Aptitude",
          "Logical Reasoning",
          "Verbal Ability",
          "Programming Concepts",
          "Computer Science Fundamentals",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% throughout academics",
          "No active backlogs",
          "Maximum gap of 2 years in education",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://careers.techmahindra.com",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'ltimindtree': {
    name: "LTI MINDTREE",
    logo: "/companies_Logo/ltimindtree.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Aptitude Test",
          "Round 2: Coding Round",
          "Round 3: Technical Interview",
          "Round 4: HR Interview",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Quantitative Aptitude",
          "Logical Reasoning",
          "Programming Fundamentals",
          "Data Structures",
          "Computer Networks",
          "DBMS",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% or 6.0 CGPA throughout academics",
          "No active backlogs",
          "Maximum gap of 2 years in education",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www.ltimindtree.com/careers/",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'hcl': {
    name: "HCL",
    logo: "/companies_Logo/hcl.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Online Assessment",
          "Round 2: Technical MCQ",
          "Round 3: Technical Interview",
          "Round 4: HR Interview",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Quantitative Aptitude",
          "Logical Reasoning",
          "English Language",
          "Programming Concepts",
          "Computer Science Fundamentals",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "60% throughout academics",
          "No active backlogs",
          "Maximum gap of 2 years in education",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www.hcltech.com/careers",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'ibm': {
    name: "IBM",
    logo: "/companies_Logo/ibm.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: IPAT (IBM Potential Ability Test)",
          "Round 2: Coding Assessment",
          "Round 3: Technical Interview",
          "Round 4: Manager Round",
          "Round 5: HR Interview",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Quantitative Aptitude",
          "Logical Reasoning",
          "English Proficiency",
          "Data Structures & Algorithms",
          "System Design",
          "Cloud Computing Basics",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "65% or 6.5 CGPA throughout academics",
          "No active backlogs",
          "Strong problem-solving skills",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://www.ibm.com/careers",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
  'google': {
    name: "GOOGLE",
    logo: "/companies_Logo/google.png",
    sections: {
      rounds: {
        title: "ROUNDS",
        content: [
          "Round 1: Online Assessment",
          "Round 2-5: Technical Interviews",
          "Round 6: Googleyness & Leadership",
          "Round 7: Hiring Committee Review",
        ],
      },
      syllabus: {
        title: "SYLLABUS",
        content: [
          "Data Structures & Algorithms",
          "System Design",
          "Object-Oriented Programming",
          "Operating Systems",
          "Problem Solving & Optimization",
          "Leadership Principles",
        ],
      },
      cutoff: {
        title: "CUT OFF",
        content: [
          "Strong academic background",
          "Excellent problem-solving skills",
          "Previous internship experience preferred",
        ],
      },
      questions: {
        title: "PREVIOUS YEARS QUESTION",
        content: ["Coming Soon..."],
      },
      experience: {
        title: "INTERVIEW EXPERIENCE",
        content: ["Coming Soon..."],
      },
      portal: {
        title: "CAREER PORTAL",
        link: "https://careers.google.com",
      },
      prep: {
        title: "START PREP",
        content: ["Begin your preparation journey"],
      },
    },
  },
};

export default function CompanyPage() {  const params = useParams();
  const router = useRouter();
  const companyId = normalizeCompanyId(params.companyId);
  const company = companyDetails[companyId];
  const [activeSection, setActiveSection] = useState("rounds");

  if (!company) {
    return (
      <div className="min-h-screen bg-black/95 flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-3xl font-bold text-white mb-4">Company Not Found</h1>
          <p className="text-gray-400 mb-8">We couldn't find the company you're looking for.</p>
          <Link href="/company_list">
            <motion.button
              className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors text-lg"
              whileHover={{ x: -4 }}
              whileTap={{ scale: 0.95 }}
            >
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
              Back to Companies List
            </motion.button>
          </Link>
        </div>
      </div>
    );
  }

  const sidebarItems = Object.keys(company.sections).map(key => ({
    id: key,
    ...company.sections[key]
  }));

  return (
    <div className="min-h-screen bg-black">
      {/* Company Header */}
      <div className="sticky top-0 z-10 w-full bg-background px-4 py-4 md:py-6">
        <div className="max-w-7xl mx-auto">
          {/* Back Button */}
          <div className="flex items-center mb-4">
            <Link href="/company_list">
              <motion.button
                className="inline-flex items-center text-gray-400 hover:text-white transition-colors text-sm md:text-base group"
                whileHover={{ x: -4 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg
                  className="w-4 h-4 md:w-5 md:h-5 mr-2"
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
                Back to Companies
              </motion.button>
            </Link>
          </div>
          
          {/* Company Info */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <div className="w-16 h-16 md:w-20 md:h-20 relative">
              <Image
                src={company.logo}
                alt={`${company.name} logo`}
                fill
                style={{ objectFit: "contain" }}
                priority
              />
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl text-center sm:text-left font-bold bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
              {company.name}
            </h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 md:px-6 md:py-8">
        <div className="flex flex-col lg:flex-row gap-6 md:gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-4 lg:pb-0">
            <div className="flex lg:flex-col gap-2 min-w-max lg:min-w-0">                {sidebarItems.map((item) => (
                item.id === "prep" ? (
                  <Link href={`/preparation/${companyId}`} key={item.id}>
                    <motion.button
                      className={`w-full px-4 py-2.5 md:py-3 rounded-lg transition-all whitespace-nowrap text-sm md:text-base 
                        ${activeSection === item.id 
                          ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-900/20" 
                          : "bg-gray-900 text-blue-400 hover:bg-gray-800 hover:text-blue-300 border border-blue-500/30"}`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="flex items-center justify-center">
                        {item.title}
                        <svg
                          className="w-4 h-4 ml-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 7l5 5m0 0l-5 5m5-5H6"
                          />
                        </svg>
                      </span>
                    </motion.button>
                  </Link>
                ) : (
                  <motion.button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`px-4 py-2.5 md:py-3 rounded-lg transition-all whitespace-nowrap text-sm md:text-base ${
                      activeSection === item.id
                        ? "bg-gray-700 text-white shadow-lg shadow-blue-900/20"
                        : "bg-gray-900 text-gray-300 hover:bg-gray-800"
                    }`}
                    whileTap={{ scale: 0.98 }}
                  >
                    {item.title}
                  </motion.button>
                )
              ))}
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-gradient-to-br from-gray-900 to-black rounded-lg border border-gray-800 p-4 md:p-6"
              >
                <h2 className="text-xl md:text-2xl font-bold text-white mb-4 md:mb-6 pb-3 border-b border-gray-700">
                  {company.sections[activeSection].title}
                </h2>

                {activeSection === "prep" ? (
                  <Link href={`/preparation/${companyId}`}>
                    <motion.button
                      className="inline-flex items-center justify-center w-full px-6 py-3 text-base font-medium text-white bg-blue-600 rounded-lg shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Start Your Preparation Journey
                      <svg
                        className="w-5 h-5 ml-2 -mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </motion.button>
                  </Link>
                ) : company.sections[activeSection].link ? (
                  <a
                    href={company.sections[activeSection].link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors text-sm md:text-base"
                  >
                    Visit Portal
                    <svg
                      className="w-4 h-4 md:w-5 md:h-5 ml-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </a>
                ) : (
                  <ul className="space-y-2 md:space-y-3">
                    {company.sections[activeSection].content.map((item, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start"
                      >
                        <span className="text-blue-400 mr-2 md:mr-3 shrink-0">•</span>
                        <span className="text-gray-300 text-sm md:text-base">{item}</span>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
