import { UserPlus, Compass, FileEdit, Users, BarChart3, LineChart } from "lucide-react";

export const howItWorks = [
  {
    title: "Sign Up & Personalize",
    description: "Create your account and set your background, goals, and interests for a tailored experience.",
    icon: <UserPlus className="w-8 h-8 text-primary" />,
  },
  {
    title: "Explore Resource Arena",
    description: "Access curated resources: company insights, interview prep, resume tools, assessments, and community forums.",
    icon: <Compass className="w-8 h-8 text-primary" />,
  },
  {
    title: "Build & Optimize Resume",
    description: "Use AI-powered tools to create, edit, and check ATS-friendly resumes and generate cover letters.",
    icon: <FileEdit className="w-8 h-8 text-primary" />,
  },
  {
    title: "Practice & Prepare",
    description: "Prepare for interviews with real questions, quizzes, and skill assessments for every placement round.",
    icon: <Users className="w-8 h-8 text-primary" />,
  },
  {
    title: "Track Progress & Get Insights",
    description: "Monitor your growth, receive feedback, and adjust your learning path with analytics and personalized recommendations.",
    icon: <BarChart3 className="w-8 h-8 text-primary" />,
  },
];
