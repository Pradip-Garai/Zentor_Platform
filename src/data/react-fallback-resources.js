/**
 * Fallback resources for React roadmap
 * These are reliable, verified resources that can be used as fallbacks
 * when the API returns invalid or unavailable resources
 */

export const reactFallbackResources = {
  beginner: [
    {
      name: "React Official Documentation - Getting Started",
      type: "documentation",
      platform: "React",
      url: "https://react.dev/learn",
      description: "Official React documentation with interactive examples and comprehensive guides",
      difficulty: "beginner",
      estimatedTime: "3 hours"
    },
    {
      name: "React Tutorial: Tic-Tac-Toe Game",
      type: "tutorial",
      platform: "React",
      url: "https://react.dev/learn/tutorial-tic-tac-toe",
      description: "Official React tutorial building a simple game to learn fundamentals",
      difficulty: "beginner",
      estimatedTime: "2 hours"
    },
    {
      name: "React Crash Course 2023",
      type: "video",
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=w7ejDZ8SWv8",
      description: "Traversy Media's comprehensive React crash course for beginners",
      difficulty: "beginner",
      estimatedTime: "1 hour 30 minutes"
    },
    {
      name: "Learn React in 30 Minutes",
      type: "video",
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=hQAHSlTtcmY",
      description: "Web Dev Simplified's quick introduction to React fundamentals",
      difficulty: "beginner",
      estimatedTime: "30 minutes"
    },
    {
      name: "React Tutorial for Beginners",
      type: "video",
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=SqcY0GlETPk",
      description: "Programming with Mosh's beginner-friendly React tutorial",
      difficulty: "beginner",
      estimatedTime: "2 hours 30 minutes"
    },
    {
      name: "React JS - React Tutorial for Beginners",
      type: "video",
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=Ke90Tje7VS0",
      description: "Programming with Mosh's React fundamentals tutorial",
      difficulty: "beginner",
      estimatedTime: "1 hour"
    },
    {
      name: "React Hooks Course - All React Hooks Explained",
      type: "video",
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=LlvBzyy-558",
      description: "Comprehensive guide to React Hooks by PedroTech",
      difficulty: "beginner to intermediate",
      estimatedTime: "1 hour 15 minutes"
    }
  ],
  intermediate: [
    {
      name: "React Hooks Documentation",
      type: "documentation",
      platform: "React",
      url: "https://react.dev/reference/react",
      description: "Official React documentation for Hooks",
      difficulty: "intermediate",
      estimatedTime: "2 hours"
    },
    {
      name: "React Router Tutorial",
      type: "tutorial",
      platform: "React Router",
      url: "https://reactrouter.com/en/main/start/tutorial",
      description: "Official React Router tutorial for client-side navigation",
      difficulty: "intermediate",
      estimatedTime: "1 hour 30 minutes"
    },
    {
      name: "React Context API Tutorial",
      type: "video",
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=4UZrsTqkcW4",
      description: "FreeCodeCamp's full React course with Context API section",
      difficulty: "intermediate",
      estimatedTime: "1 hour 20 minutes"
    },
    {
      name: "Redux Toolkit Tutorial",
      type: "video",
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=bbkBuqC1rU4",
      description: "Modern Redux with Redux Toolkit by Dave Gray",
      difficulty: "intermediate",
      estimatedTime: "2 hours"
    },
    {
      name: "React Performance Optimization",
      type: "article",
      platform: "Web.dev",
      url: "https://web.dev/articles/react-performance-optimization",
      description: "Techniques to optimize React application performance",
      difficulty: "intermediate",
      estimatedTime: "45 minutes"
    },
    {
      name: "React Testing Library Tutorial",
      type: "documentation",
      platform: "Testing Library",
      url: "https://testing-library.com/docs/react-testing-library/intro/",
      description: "Guide to testing React components with Testing Library",
      difficulty: "intermediate",
      estimatedTime: "1 hour"
    }
  ],
  advanced: [
    {
      name: "Advanced React Patterns",
      type: "course",
      platform: "FrontendMasters",
      url: "https://frontendmasters.com/courses/advanced-react-patterns/",
      description: "Kent C. Dodds' course on advanced React patterns",
      difficulty: "advanced",
      estimatedTime: "4 hours"
    },
    {
      name: "React Server Components",
      type: "documentation",
      platform: "React",
      url: "https://react.dev/blog/2020/12/21/data-fetching-with-react-server-components",
      description: "Official documentation on React Server Components",
      difficulty: "advanced",
      estimatedTime: "1 hour"
    },
    {
      name: "React Suspense and Concurrent Features",
      type: "video",
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=pj5N-Khihgc",
      description: "Jack Herrington's explanation of React Suspense",
      difficulty: "advanced",
      estimatedTime: "30 minutes"
    },
    {
      name: "React Performance Optimization with React.memo, useMemo and useCallback",
      type: "video",
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=qySZIzZvZOY",
      description: "Web Dev Simplified's guide to React performance optimization",
      difficulty: "advanced",
      estimatedTime: "20 minutes"
    },
    {
      name: "Custom React Hooks",
      type: "article",
      platform: "LogRocket",
      url: "https://blog.logrocket.com/the-ultimate-guide-to-custom-react-hooks/",
      description: "Comprehensive guide to building custom React hooks",
      difficulty: "advanced",
      estimatedTime: "45 minutes"
    },
    {
      name: "React TypeScript Guide",
      type: "documentation",
      platform: "GitHub",
      url: "https://github.com/typescript-cheatsheets/react",
      description: "Comprehensive guide to using TypeScript with React",
      difficulty: "advanced",
      estimatedTime: "2 hours"
    }
  ],
  expert: [
    {
      name: "Building a Compiler with React",
      type: "article",
      platform: "Overreacted",
      url: "https://overreacted.io/the-elements-of-ui-engineering/",
      description: "Dan Abramov's deep dive into UI engineering concepts",
      difficulty: "expert",
      estimatedTime: "1 hour"
    },
    {
      name: "React Internals",
      type: "documentation",
      platform: "GitHub",
      url: "https://github.com/acdlite/react-fiber-architecture",
      description: "Detailed explanation of React Fiber architecture",
      difficulty: "expert",
      estimatedTime: "3 hours"
    },
    {
      name: "React Advanced Patterns",
      type: "video",
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=GjkQxkJLS0Q",
      description: "Advanced React patterns by Maxim Ivanov",
      difficulty: "expert",
      estimatedTime: "45 minutes"
    },
    {
      name: "Building a Design System with React",
      type: "course",
      platform: "Egghead",
      url: "https://egghead.io/courses/design-systems-with-react-and-typescript-in-storybook",
      description: "Emma Bostian's course on building design systems",
      difficulty: "expert",
      estimatedTime: "3 hours 30 minutes"
    },
    {
      name: "React Server Components Deep Dive",
      type: "video",
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=TQQPAU21ZUw",
      description: "Deep dive into React Server Components",
      difficulty: "expert",
      estimatedTime: "1 hour 15 minutes"
    }
  ]
};

export const reactFallbackProjects = {
  beginner: [
    {
      name: "Todo List Application",
      description: "Build a simple todo list with React to practice state management and basic React concepts",
      skills: ["Components", "State", "Events", "Forms"],
      estimatedTime: "3-4 hours"
    },
    {
      name: "Weather App",
      description: "Create a weather app that fetches data from a weather API and displays current conditions",
      skills: ["API integration", "Hooks", "State management", "Conditional rendering"],
      estimatedTime: "4-6 hours"
    }
  ],
  intermediate: [
    {
      name: "E-commerce Product Page",
      description: "Build a product page with filtering, sorting, and cart functionality",
      skills: ["Complex state management", "useReducer", "Context API", "Filter functionality"],
      estimatedTime: "1-2 days"
    },
    {
      name: "Blog Platform",
      description: "Create a blog with React Router for navigation, listing posts, and viewing individual posts",
      skills: ["React Router", "API integration", "Markdown rendering", "Form validation"],
      estimatedTime: "2-3 days"
    }
  ],
  advanced: [
    {
      name: "Real-time Chat Application",
      description: "Build a chat app with features like real-time messaging, user status, and notifications",
      skills: ["WebSockets", "Authentication", "Complex state management", "Performance optimization"],
      estimatedTime: "3-5 days"
    },
    {
      name: "Dashboard with Data Visualization",
      description: "Create an analytics dashboard with charts, filters, and data export functionality",
      skills: ["Data visualization libraries", "Complex state", "Performance optimization", "Data filtering"],
      estimatedTime: "4-6 days"
    }
  ],
  expert: [
    {
      name: "Custom React Framework",
      description: "Build a small framework on top of React with custom hooks, components, and utilities",
      skills: ["Advanced hooks", "Custom renderers", "Performance optimization", "Library design"],
      estimatedTime: "1-2 weeks"
    },
    {
      name: "Collaborative Editor",
      description: "Create a real-time collaborative text or code editor with conflict resolution",
      skills: ["WebSockets", "Conflict resolution algorithms", "Custom rendering", "Advanced state management"],
      estimatedTime: "2-3 weeks"
    }
  ]
};
