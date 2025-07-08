/**
 * Generic fallback resources for various programming topics
 * These are reliable, verified resources that can be used when the API returns invalid resources
 */

export const topicDetectors = {
  react: /react|reactjs/i,
  javascript: /javascript|js|ecmascript/i,
  python: /python/i,
  java: /\bjava\b/i,  // \b for word boundaries to avoid matching "javascript"
  csharp: /c#|csharp|\.net/i,
  cpp: /c\+\+|cpp/i,
  golang: /\bgo\b|golang/i,
  rust: /\Trust\b/i,
  typescript: /typescript|ts/i,
  web: /web development|frontend|backend|fullstack|html|css/i,
  mobile: /mobile|android|ios|react native|swift|flutter/i,
  database: /database|sql|nosql|mongodb|postgresql/i,
  devops: /devops|docker|kubernetes|aws|cloud|ci\/cd/i,
  machinelearning: /machine learning|ml|ai|artificial intelligence|data science/i,
};

export const generalFallbackResources = {
  javascript: {
    beginner: [
      {
        name: "JavaScript - The Complete Guide 2023",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=jS4aFq5-91M",
        description: "FreeCodeCamp's JavaScript full course for beginners",
        difficulty: "beginner",
        estimatedTime: "3 hours"
      },
      {
        name: "JavaScript MDN Documentation",
        type: "documentation",
        platform: "MDN",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
        description: "Official JavaScript guide from Mozilla Developer Network",
        difficulty: "beginner to intermediate",
        estimatedTime: "2 hours"
      },
      {
        name: "JavaScript Tutorial for Beginners",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=W6NZfCO5SIk",
        description: "Programming with Mosh's JavaScript tutorial",
        difficulty: "beginner",
        estimatedTime: "1 hour"
      },
      {
        name: "Learn JavaScript - Full Course for Beginners",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=PkZNo7MFNFg",
        description: "FreeCodeCamp's JavaScript beginner course",
        difficulty: "beginner",
        estimatedTime: "3 hours"
      },
      {
        name: "JavaScript.info",
        type: "documentation",
        platform: "JavaScript.info",
        url: "https://javascript.info/",
        description: "Modern JavaScript tutorial with interactive examples",
        difficulty: "beginner to advanced",
        estimatedTime: "4 hours"
      }
    ],
    intermediate: [
      {
        name: "JavaScript: Understanding the Weird Parts",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=Bv_5Zv5c-Ts",
        description: "Deep dive into JavaScript concepts",
        difficulty: "intermediate",
        estimatedTime: "3 hours 30 minutes"
      },
      {
        name: "Asynchronous JavaScript",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=ZYb_ZU8LNxs",
        description: "Net Ninja's async JavaScript course",
        difficulty: "intermediate",
        estimatedTime: "1 hour 15 minutes"
      },
      {
        name: "Functional Programming in JavaScript",
        type: "documentation",
        platform: "Medium",
        url: "https://medium.com/javascript-scene/master-the-javascript-interview-what-is-functional-programming-7f218c68b3a0",
        description: "Eric Elliott's guide to functional programming in JS",
        difficulty: "intermediate",
        estimatedTime: "30 minutes"
      },
      {
        name: "JavaScript Design Patterns",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=vUe1oGgHIEk",
        description: "Design patterns in JavaScript",
        difficulty: "intermediate",
        estimatedTime: "1 hour 30 minutes"
      },
      {
        name: "You Don't Know JS",
        type: "documentation",
        platform: "GitHub",
        url: "https://github.com/getify/You-Dont-Know-JS",
        description: "Deep dive into JavaScript language mechanisms",
        difficulty: "intermediate to advanced",
        estimatedTime: "5 hours"
      }
    ],
    advanced: [
      {
        name: "JavaScript: The Hard Parts",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=ZhibhO8YLNk",
        description: "Will Sentance's advanced JavaScript concepts",
        difficulty: "advanced",
        estimatedTime: "4 hours"
      },
      {
        name: "JavaScript Engines: How Do They Even?",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=p-iiEDtpy6I",
        description: "Franziska Hinkelmann's talk on JavaScript engines",
        difficulty: "advanced",
        estimatedTime: "30 minutes"
      }
    ]
  },
  python: {
    beginner: [
      {
        name: "Python Full Course for Beginners",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=_uQrJ0TkZlc",
        description: "Programming with Mosh's Python course",
        difficulty: "beginner",
        estimatedTime: "6 hours"
      },
      {
        name: "Python Documentation",
        type: "documentation",
        platform: "Python.org",
        url: "https://docs.python.org/3/tutorial/",
        description: "Official Python tutorial documentation",
        difficulty: "beginner",
        estimatedTime: "3 hours"
      }
    ]
  },
  web: {
    beginner: [
      {
        name: "HTML Crash Course For Absolute Beginners",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=UB1O30fR-EE",
        description: "Traversy Media's HTML basics",
        difficulty: "beginner",
        estimatedTime: "1 hour"
      },
      {
        name: "CSS Crash Course For Absolute Beginners",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=yfoY53QXEnI",
        description: "Traversy Media's CSS basics",
        difficulty: "beginner",
        estimatedTime: "1 hour 25 minutes"
      }
    ]
  },
  machinelearning: {
    beginner: [
      {
        name: "Machine Learning Crash Course",
        type: "course",
        platform: "Google",
        url: "https://developers.google.com/machine-learning/crash-course",
        description: "Google's Machine Learning course with TensorFlow",
        difficulty: "beginner to intermediate",
        estimatedTime: "15 hours"
      },
      {
        name: "Machine Learning for Everybody",
        type: "video",
        platform: "YouTube",
        url: "https://www.youtube.com/watch?v=i_LwzRVP7bg",
        description: "FreeCodeCamp's ML course",
        difficulty: "beginner",
        estimatedTime: "2 hours"
      }
    ]
  }
};

// Generic fallback projects that work for most programming topics
export const genericFallbackProjects = {
  beginner: [
    {
      name: "Personal Portfolio Website",
      description: "Create a responsive personal portfolio to showcase your skills and projects. Include an about section, skills, project gallery, and contact form.",
      skills: ["HTML", "CSS", "Responsive Design", "Basic JavaScript"],
      estimatedTime: "1-2 weeks",
      repositoryUrl: "https://github.com/topics/portfolio-website"
    },
    {
      name: "Interactive Quiz Application",
      description: "Build a quiz app with multiple-choice questions, score tracking, and instant feedback. Implement a timer and save high scores.",
      skills: ["DOM Manipulation", "Event Handling", "State Management", "Local Storage"],
      estimatedTime: "1 week",
      repositoryUrl: "https://github.com/topics/quiz-app"
    },
    {
      name: "To-Do List Manager",
      description: "Create a task management application with features like adding, editing, completing, and deleting tasks. Include categorization and persistence.",
      skills: ["CRUD Operations", "Event Handling", "Local Storage", "DOM Manipulation"],
      estimatedTime: "3-5 days",
      repositoryUrl: "https://github.com/topics/todo-app"
    }
  ],
  intermediate: [
    {
      name: "Weather Dashboard",
      description: "Build a weather application that fetches and displays current weather and forecasts for different locations. Use a weather API and implement geolocation.",
      skills: ["API Integration", "Asynchronous JavaScript", "Data Visualization", "Geolocation"],
      estimatedTime: "1-2 weeks",
      repositoryUrl: "https://github.com/topics/weather-app"
    },
    {
      name: "E-commerce Product Page",
      description: "Implement a responsive product page with product gallery, variations selection, cart functionality, and related products section.",
      skills: ["Advanced CSS", "State Management", "Shopping Cart Logic", "Responsive Design"],
      estimatedTime: "1-2 weeks",
      repositoryUrl: "https://github.com/topics/ecommerce"
    },
    {
      name: "Blog Content Management System",
      description: "Create a simple CMS for blog posts with user authentication, post creation/editing, comments, and basic analytics.",
      skills: ["Authentication", "Database Integration", "CRUD Operations", "Content Management"],
      estimatedTime: "2-3 weeks",
      repositoryUrl: "https://github.com/topics/blog-cms"
    }
  ],
  advanced: [
    {
      name: "Real-time Chat Application",
      description: "Build a real-time messaging application with features like private chats, group chats, message status, and file sharing.",
      skills: ["WebSockets", "Real-time Data", "User Authentication", "Persistent Storage"],
      estimatedTime: "2-3 weeks",
      repositoryUrl: "https://github.com/topics/chat-app"
    },
    {
      name: "Social Media Dashboard",
      description: "Create a comprehensive dashboard that aggregates and displays data from multiple social media platforms with analytics and scheduling features.",
      skills: ["Multiple API Integration", "Data Visualization", "OAuth", "Scheduled Tasks"],
      estimatedTime: "3-4 weeks",
      repositoryUrl: "https://github.com/topics/social-dashboard"
    },
    {
      name: "Project Management Tool",
      description: "Develop a project management application with features like task boards, team collaboration, progress tracking, and file attachments.",
      skills: ["Complex State Management", "Drag and Drop Interface", "User Roles", "Real-time Updates"],
      estimatedTime: "3-4 weeks",
      repositoryUrl: "https://github.com/topics/project-management"
    }
  ],
  expert: [
    {
      name: "Collaborative Code Editor",
      description: "Build a real-time collaborative code editor with syntax highlighting, version control integration, and pair programming capabilities.",
      skills: ["WebSockets", "Text Manipulation", "Version Control", "Operational Transformation"],
      estimatedTime: "4-6 weeks",
      repositoryUrl: "https://github.com/topics/collaborative-editor"
    },
    {
      name: "E-learning Platform",
      description: "Create a comprehensive learning management system with course creation, video lessons, quizzes, progress tracking, and certification.",
      skills: ["Video Streaming", "Payment Processing", "User Management", "Content Management"],
      estimatedTime: "6-8 weeks",
      repositoryUrl: "https://github.com/topics/elearning"
    },
    {
      name: "AI-powered Content Recommendation Engine",
      description: "Implement a recommendation system that suggests content based on user preferences, behavior analysis, and machine learning algorithms.",
      skills: ["Machine Learning Integration", "Data Analysis", "Algorithm Design", "Performance Optimization"],
      estimatedTime: "5-7 weeks",
      repositoryUrl: "https://github.com/topics/recommendation-system"
    }
  ]
};
