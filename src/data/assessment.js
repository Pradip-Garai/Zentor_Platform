export const assessmentCategories = [
  {
    id: "general-aptitude",
    name: "General Aptitude",
    category: [
      {
        id: "arithmetic",
        name: "Arithmetic",
        subcategories: [
          {
            id: "number-systems",
            name: "Number Systems",
            syllabus: [
              "Divisibility",
              "LCM & HCF",
              "Decimal & Fractions",
              "Surds",
              "Factors",
            ],
          },
          {
            id: "percentages",
            name: "Percentages",
            syllabus: [
              "Percentage basics",
              "conversions",
              "percentage change",
              "successive percentage",
            ],
          },
          {
            id: "profit-loss",
            name: "Profit and Loss",
            syllabus: [
              "Cost price",
              "selling price",
              "profit %",
              "loss %",
              "mark-up",
              "discount",
            ],
          },
          {
            id: "time-work",
            name: "Time and Work",
            syllabus: [
              "Efficiency",
              "work equivalence",
              "pipes and cisterns",
              "combined work",
            ],
          },
          {
            id: "speed-distance",
            name: "Speed, Time, and Distance",
            syllabus: [
              "Relative speed",
              "average speed",
              "trains",
              "boats and streams",
            ],
          },
          {
            id: "ratio-proportion",
            name: "Ratio and Proportion",
            syllabus: [
              "Simple and compound ratios",
              "direct and inverse proportion",
              "partnership",
            ],
          },
          {
            id: "averages",
            name: "Averages",
            syllabus: [
              "Mean",
              "weighted average",
              "age-based problems",
              "deviation",
            ],
          },
        ],
      },
      {
        id: "logical-reasoning",
        name: "Logical Reasoning",
        subcategories: [
          {
            id: "series-completion",
            name: "Series Completion",
            syllabus: [
              "Number series",
              "alphabet series",
              "pattern recognition",
            ],
          },
          {
            id: "coding-decoding",
            name: "Coding-Decoding",
            syllabus: [
              "Letter shifting",
              "symbol-based codes",
              "matrix coding",
            ],
          },
          {
            id: "blood-relations",
            name: "Blood Relations",
            syllabus: [
              "Family tree",
              "coded relations",
              "puzzle-based questions",
            ],
          },
          {
            id: "direction-sense",
            name: "Direction Sense",
            syllabus: [
              "Compass-based problems",
              "angular turns",
              "distance calculation",
            ],
          },
          {
            id: "sitting-arrangements",
            name: "Sitting Arrangements",
            syllabus: [
              "Linear",
              "circular",
              "rectangular",
              "complex arrangement",
            ],
          },
          {
            id: "puzzles",
            name: "Puzzles",
            syllabus: [
              "Logic-based puzzles",
              "distribution puzzles",
              "floor-based arrangement",
            ],
          },
        ],
      },
      {
        id: "verbal-reasoning",
        name: "Verbal Reasoning",
        subcategories: [
          {
            id: "reading-comprehension",
            name: "Reading Comprehension",
            syllabus: [
              "Passage understanding",
              "main idea",
              "inference",
              "tone",
              "vocabulary",
            ],
          },
          {
            id: "sentence-correction",
            name: "Sentence Correction",
            syllabus: [
              "Grammar rules",
              "sentence structure",
              "verb usage",
              "modifiers",
            ],
          },
          {
            id: "synonyms-antonyms",
            name: "Synonyms and Antonyms",
            syllabus: [
              "Vocabulary building",
              "contextual usage",
              "multiple meanings",
            ],
          },
          {
            id: "analogies",
            name: "Analogies",
            syllabus: ["Word pair relationships", "logic-based analogies"],
          },
          {
            id: "para-jumbles",
            name: "Para Jumbles",
            syllabus: ["Sentence rearrangement", "coherence", "logical flow"],
          },
        ],
      },
    ],
  },
  {
    id: "programming-language",
    name: "Programming Language",
    category: [
      {
        id: "c",
        name: "C",
        subcategories: [
          {
            id: "c-basics",
            name: "Basics",
            syllabus: ["Syntax", "keywords", "operators", "input/output"],
          },
          {
            id: "c-data-types",
            name: "Data Types",
            syllabus: ["Primitive types", "type casting", "enums"],
          },
          {
            id: "c-control-structures",
            name: "Control Structures",
            syllabus: ["If-else", "loops", "switch-case"],
          },
          {
            id: "c-functions",
            name: "Functions",
            syllabus: ["Declaration", "recursion", "scope", "parameters"],
          },
          {
            id: "c-pointers",
            name: "Pointers",
            syllabus: ["Pointers", "pointer arithmetic", "pointer to pointer"],
          },
          {
            id: "c-structures-unions",
            name: "Structures and Unions",
            syllabus: ["Structs", "unions", "memory layout"],
          },
        ],
      },
      {
        id: "c++",
        name: "C++",
        subcategories: [
          {
            id: "cpp-basics",
            name: "Basics",
            syllabus: ["Syntax", "input/output", "namespaces"],
          },
          {
            id: "cpp-oop",
            name: "Object-Oriented Concepts",
            syllabus: ["Classes", "objects", "inheritance", "polymorphism"],
          },
          {
            id: "cpp-templates",
            name: "Templates",
            syllabus: ["Function templates", "class templates", "STL intro"],
          },
          {
            id: "cpp-stl",
            name: "STL",
            syllabus: ["Vectors", "maps", "sets", "iterators", "algorithms"],
          },
          {
            id: "cpp-memory-management",
            name: "Memory Management",
            syllabus: ["New/delete", "constructors", "destructors"],
          },
        ],
      },
      {
        id: "java",
        name: "Java",
        subcategories: [
          {
            id: "java-basics",
            name: "Basics",
            syllabus: ["Syntax", "data types", "operators", "input/output"],
          },
          {
            id: "java-oop",
            name: "Object-Oriented Concepts",
            syllabus: [
              "Encapsulation",
              "inheritance",
              "polymorphism",
              "abstraction",
            ],
          },
          {
            id: "java-collections",
            name: "Collections Framework",
            syllabus: ["List", "Set", "Map", "Iterator", "Collections class"],
          },
          {
            id: "java-exceptions",
            name: "Exception Handling",
            syllabus: ["Try-catch", "throw", "throws", "custom exceptions"],
          },
          {
            id: "java-multithreading",
            name: "Multithreading",
            syllabus: [
              "Thread class",
              "Runnable",
              "synchronization",
              "lifecycle",
            ],
          },
        ],
      },
      {
        id: "python",
        name: "Python",
        subcategories: [
          {
            id: "python-basics",
            name: "Basics",
            syllabus: ["Syntax", "variables", "input/output", "loops"],
          },
          {
            id: "python-data-structures",
            name: "Data Structures",
            syllabus: ["Lists", "tuples", "sets", "dictionaries"],
          },
          {
            id: "python-functions",
            name: "Functions",
            syllabus: ["Def", "args", "kwargs", "recursion"],
          },
          {
            id: "python-modules",
            name: "Modules and Packages",
            syllabus: ["Import", "pip", "virtualenv", "standard libraries"],
          },
          {
            id: "python-oop",
            name: "Object-Oriented Concepts",
            syllabus: ["Classes", "inheritance", "magic methods"],
          },
        ],
      },
      {
        id: "c#",
        name: "C#",
        subcategories: [
          {
            id: "csharp-basics",
            name: "Basics",
            syllabus: ["Syntax", "variables", "operators"],
          },
          {
            id: "csharp-oop",
            name: "Object-Oriented Concepts",
            syllabus: ["Encapsulation", "interfaces", "inheritance"],
          },
          {
            id: "csharp-linq",
            name: "LINQ",
            syllabus: ["LINQ queries", "filtering", "projections"],
          },
          {
            id: "csharp-async-await",
            name: "Async and Await",
            syllabus: ["Asynchronous programming", "Task", "await"],
          },
        ],
      },
      {
        id: "javascript",
        name: "JavaScript",
        subcategories: [
          {
            id: "javascript-basics",
            name: "Basics",
            syllabus: ["Variables", "operators", "functions", "scope"],
          },
          {
            id: "javascript-dom",
            name: "DOM Manipulation",
            syllabus: ["Selectors", "events", "DOM tree", "styling"],
          },
          {
            id: "javascript-async",
            name: "Asynchronous JavaScript",
            syllabus: ["Promises", "async/await", "callbacks"],
          },
          {
            id: "javascript-frameworks",
            name: "Frameworks (e.g., React, Angular, Vue)",
            syllabus: [
              "Basics of each framework",
              "components",
              "props",
              "state",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "cs-fundamental",
    name: "CS Fundamental",
    category: [
      {
        id: "dsa",
        name: "DSA",
        subcategories: [
          {
            id: "arrays",
            name: "Arrays",
            syllabus: ["1D", "2D arrays", "insertion", "deletion", "traversal"],
          },
          {
            id: "linked-lists",
            name: "Linked Lists",
            syllabus: ["Singly", "doubly", "circular", "operations"],
          },
          {
            id: "stacks-queues",
            name: "Stacks and Queues",
            syllabus: ["Push/pop", "circular queue", "priority queue"],
          },
          {
            id: "trees",
            name: "Trees",
            syllabus: ["Binary trees", "BST", "traversals", "heaps"],
          },
          {
            id: "graphs",
            name: "Graphs",
            syllabus: ["Adjacency matrix/list", "BFS", "DFS", "shortest path"],
          },
          {
            id: "sorting",
            name: "Sorting",
            syllabus: ["Bubble", "selection", "merge", "quick", "radix sort"],
          },
          {
            id: "searching",
            name: "Searching",
            syllabus: ["Linear", "binary", "hashing", "pattern search"],
          },
        ],
      },
      {
        id: "dbms",
        name: "DBMS",
        subcategories: [
          {
            id: "relational-model",
            name: "Relational Model",
            syllabus: ["Tables", "keys", "ER diagram", "constraints"],
          },
          {
            id: "sql",
            name: "SQL",
            syllabus: ["Select", "join", "subqueries", "DDL", "DML"],
          },
          {
            id: "normalization",
            name: "Normalization",
            syllabus: ["1NF", "2NF", "3NF", "BCNF", "decomposition"],
          },
          {
            id: "transactions",
            name: "Transactions",
            syllabus: ["ACID properties", "concurrency", "schedules"],
          },
          {
            id: "indexing",
            name: "Indexing",
            syllabus: ["Primary", "secondary", "B-trees", "hash indexing"],
          },
        ],
      },
      {
        id: "software",
        name: "Software",
        subcategories: [
          {
            id: "sdlc",
            name: "Software Development Life Cycle",
            syllabus: ["Phases of SDLC", "models (waterfall, spiral)"],
          },
          {
            id: "agile",
            name: "Agile Methodologies",
            syllabus: ["Scrum", "sprint", "Kanban", "user stories"],
          },
          {
            id: "software-testing",
            name: "Software Testing",
            syllabus: ["Unit", "integration", "system", "acceptance testing"],
          },
        ],
      },
      {
        id: "hardware",
        name: "Hardware",
        subcategories: [
          {
            id: "computer-architecture",
            name: "Computer Architecture",
            syllabus: ["Instruction cycle", "ALU", "CPU design"],
          },
          {
            id: "memory-hierarchy",
            name: "Memory Hierarchy",
            syllabus: ["Cache", "RAM", "ROM", "virtual memory"],
          },
          {
            id: "input-output",
            name: "Input/Output",
            syllabus: ["I/O ports", "DMA", "interrupts"],
          },
        ],
      },
      {
        id: "os",
        name: "OS",
        subcategories: [
          {
            id: "process-management",
            name: "Process Management",
            syllabus: ["Scheduling", "threads", "synchronization"],
          },
          {
            id: "memory-management",
            name: "Memory Management",
            syllabus: ["Paging", "segmentation", "allocation"],
          },
          {
            id: "file-systems",
            name: "File Systems",
            syllabus: ["File structure", "access methods", "allocation"],
          },
          {
            id: "deadlocks",
            name: "Deadlocks",
            syllabus: ["Detection", "avoidance", "prevention"],
          },
        ],
      },
      {
        id: "ai",
        name: "AI",
        subcategories: [
          {
            id: "intro-to-ai",
            name: "Introduction to AI",
            syllabus: ["History", "goals", "applications of AI"],
          },
          {
            id: "ml-basics",
            name: "Machine Learning Basics",
            syllabus: [
              "Supervised",
              "unsupervised",
              "overfitting",
              "underfitting",
            ],
          },
          {
            id: "neural-networks",
            name: "Neural Networks",
            syllabus: ["Perceptron", "activation functions", "backpropagation"],
          },
        ],
      },
      {
        id: "system-designing",
        name: "System Designing",
        subcategories: [
          {
            id: "scalability",
            name: "Scalability",
            syllabus: ["Horizontal vs vertical", "caching", "load balancers"],
          },
          {
            id: "availability",
            name: "Availability",
            syllabus: ["Failover", "redundancy", "replication"],
          },
          {
            id: "database-design",
            name: "Database Design",
            syllabus: ["ER models", "schema design", "sharding"],
          },
          {
            id: "api-design",
            name: "API Design",
            syllabus: ["REST principles", "versioning", "authentication"],
          },
        ],
      },
    ],
  },
];
