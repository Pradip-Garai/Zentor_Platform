import { OpenAI } from 'openai';
import { NextResponse } from 'next/server';
import { groqApiKeyManager } from '@/lib/utils';
import { reactFallbackResources, reactFallbackProjects } from '@/data/react-fallback-resources';
import { topicDetectors, generalFallbackResources, genericFallbackProjects } from '@/data/general-fallback-resources';

// Will initialize Groq instance with a key from the rotation system

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// New detailed logging function for better debugging
const logErrorDetails = (phase, error, details = {}) => {
  console.error(`------- ERROR IN ${phase} -------`);
  console.error(`Message: ${error.message}`);
  
  if (error.stack) {
    console.error(`Stack: ${error.stack.split('\n')[0]}`);
  }
  
  if (Object.keys(details).length > 0) {
    console.error('Additional details:');
    for (const [key, value] of Object.entries(details)) {
      console.error(`  ${key}: ${typeof value === 'object' ? JSON.stringify(value) : value}`);
    }
  }
  
  console.error('------- END ERROR INFO -------');
};

const cleanJSONString = (text) => {
  try {
    const possibleJson = text.match(/\[\s*{[\s\S]*}\s*\]/);
    if (!possibleJson) {
      throw new Error('No JSON array found in response');
    }

    let jsonText = possibleJson[0];

    
    jsonText = jsonText
      .replace(/[\u2018\u2019\u201C\u201D]/g, '"') 
      .replace(/\n/g, ' ') 
      .replace(/\s+/g, ' ') 
      .replace(/,\s*([\]}])/g, '$1') 
      .trim();

   
    const parsed = JSON.parse(jsonText);
    return JSON.stringify(parsed); 
  } catch (e) {
    console.error('JSON Cleanup Error:', e);
    throw e;
  }
};

export async function POST(req) {
  try {
    const { topic } = await req.json();

    if (!topic) {
      return NextResponse.json(
        { error: 'Topic is required' },
        { status: 400 }
      );
    }
    
    // Use only Groq API
    const result = await tryGroqAPI(topic);
    if (result.success) {
      return NextResponse.json({ roadmap: result.data });
    }
    
    // Groq API failed
    return NextResponse.json(
      { 
        error: `Failed to generate a valid roadmap`,
        message: "Our service is currently experiencing high demand. Please try again in a few minutes.",
        details: process.env.NODE_ENV === 'development' ? result.error?.message : undefined
      },
      { status: 500 }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );     
  }
}

// Function to try generating content with Groq API
async function tryGroqAPI(topic) {
  // Get all available API keys
  const apiKeys = groqApiKeyManager.getAllKeys();
  if (apiKeys.length === 0) {
    return { success: false, error: new Error("No Groq API keys configured") };
  }
  
  // Try API keys until one succeeds or all fail
  let lastError = null;
  for (let attempt = 0; attempt < apiKeys.length; attempt++) {
    // Get the next API key to try
    const currentKey = groqApiKeyManager.getNextKey();
    console.log(`Trying Groq API key ${currentKey.substring(0, 10)}... for roadmap generation`);
    
    try {
      // Initialize OpenAI with the Groq API key
      const openai = new OpenAI({ 
        apiKey: currentKey,
        baseURL: 'https://api.groq.com/openai/v1'
      });
      const prompt = createRoadmapPrompt(topic);
      let retryError;
      
      for (let retry = 0; retry < 3; retry++) {
        try {
          if (retry > 0) {
            await delay(Math.pow(2, retry) * 1000);
          }

          // Using Llama3-70b-8192 model (similar performance to Gemini)
          const result = await openai.chat.completions.create({
            model: "llama3-70b-8192",
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.5,
            max_tokens: 4096,
            top_p: 0.9,
          });

          const text = result.choices[0].message.content;
          console.log('Raw Groq response start:', text.substring(0, 100));

          const cleanedJson = cleanJSONString(text);
          const roadmap = JSON.parse(cleanedJson);

          if (!Array.isArray(roadmap)) {
            throw new Error('Response is not an array');
          }

          if (roadmap.length !== 4) {
            throw new Error(`Expected 4 stages, got ${roadmap.length}`);
          }
          
          // Enhanced validation to filter out invalid resources
          try {
            validateRoadmap(roadmap);
            
            // Apply fallback resources and fix formatting issues
            const enhancedRoadmap = enhanceRoadmapWithFallbacks(topic, roadmap);
            
            // Additional check - make sure we have at least 3 resources per stage after validation
            let allStagesValid = true;
            enhancedRoadmap.forEach((stage, index) => {
              if (stage.resources.length < 3) {
                console.error(`Stage ${index + 1} has insufficient valid resources (${stage.resources.length}). Need at least 3.`);
                allStagesValid = false;
              }
            });
            
            if (!allStagesValid) {
              throw new Error("Some stages have insufficient valid resources after validation");
            }
            
            return { success: true, data: enhancedRoadmap };
          } catch (validationError) {
            console.error("Validation error:", validationError.message);
            throw validationError;
          }
        } catch (error) {
          logErrorDetails(`Groq Retry ${retry + 1}`, error, {
            topic,
            keyLength: currentKey.length,
            retry: retry + 1
          });
          retryError = error;
        }
      }
      
      // If all retries failed with this API key, mark it as failed and try next key
      groqApiKeyManager.markKeyAsFailed(currentKey);
      console.log(`Marking Groq API key ${currentKey.substring(0, 10)}... as failed after 3 retries`);
      lastError = retryError || new Error("Failed to generate content with this key after multiple attempts");
    } catch (error) {
      // Mark the current key as failed
      groqApiKeyManager.markKeyAsFailed(currentKey);
      console.error(`Groq API key ${currentKey.substring(0, 10)}... failed:`, error.message);
      lastError = error;
    }
  }
  
  // All Groq API keys failed
  logErrorDetails("All Groq API keys failed", lastError, { topic });
  return { success: false, error: lastError };
}

// Function to create the roadmap prompt
function createRoadmapPrompt(topic) {
  return `Create a comprehensive learning roadmap for ${topic}.
Return ONLY a JSON array following this EXACT structure - no other text:

[
  {
    "stage": "Beginner",
    "description": "Short description",
    "duration": "2-3 weeks",
    "topics": [
      {
        "name": "Topic 1",
        "description": "Topic description",
        "keyPoints": ["Key point 1", "Key point 2"]
      }
    ],
    "resources": [
      {
        "name": "Resource name",
        "type": "video/article/course/documentation/tutorial",
        "platform": "YouTube/Udemy/FreeCodeCamp/MDN/etc",
        "url": "https://example.com",
        "description": "Resource description",
        "difficulty": "beginner/intermediate/advanced",
        "estimatedTime": "1 hour/2 weeks/etc"
      }
    ],
    "projects": [
      {
        "name": "Project name",
        "description": "What to build",
        "skills": ["Skill 1", "Skill 2"],
        "estimatedTime": "1-2 days/1 week/etc",
        "repositoryUrl": "Optional GitHub repo with starter code or example"
      }
    ]
  }
]

Requirements:
1. Exactly 4 stages: Beginner, Intermediate, Advanced, Expert
2. Each stage needs exactly:
   - 3 topics with key learning points
   - 5 resources (mix of videos, articles, tutorials from reputable platforms)
   - 2 practical projects
3. ONLY provide REAL, EXISTING resources with VALID and WORKING URLs:
   - Use COMPLETE URLs with https:// prefix
   - For YouTube videos, use ONLY full URLs like 'https://www.youtube.com/watch?v=VIDEO_ID' 
   - For documentation, use specific pages, not just homepage URLs
   - ABSOLUTELY NO placeholder or example URLs
   - VERIFY all resources actually exist (especially videos)
   - For documentation, prefer official sources (MDN, React.dev, etc.)
   - Include popular platforms like freeCodeCamp, Traversy Media, Web Dev Simplified
4. Include proper difficulty progression across stages
5. Keep descriptions concise but informative
6. For resources, prioritize:
   - Official documentation (e.g., React docs at react.dev)
   - Well-known educational platforms (freeCodeCamp, Codecademy, MDN)
   - Popular YouTube channels (Traversy Media, Academind, etc.)
   - Up-to-date content (prefer material from the last 2 years)
7. For projects, focus on practical applications that reinforce the topics
8. Return ONLY the JSON array`;
}

// Function to validate the roadmap structure
function validateRoadmap(roadmap) {
  // Counts of valid vs invalid resources for logging
  let validResources = 0;
  let invalidResources = 0;
  let validationDetails = [];
  
  roadmap.forEach((stage, index) => {
    // Track validation details for each stage
    const stageValidation = {
      stage: stage.stage,
      totalResources: stage.resources?.length || 0,
      validResources: 0,
      invalidResources: 0,
      invalidReasons: {}
    };
    
    // Basic structure validation
    if (!stage.stage || !stage.description || !stage.duration ||
        !Array.isArray(stage.topics) || stage.topics.length < 3 ||
        !Array.isArray(stage.resources) || stage.resources.length < 5 ||
        !Array.isArray(stage.projects) || stage.projects.length < 2) {
      throw new Error(`Invalid content in stage ${index + 1}`);
    }
    
    // Validate topic structure
    stage.topics.forEach((topic, tIndex) => {
      if (!topic.name || !topic.description) {
        throw new Error(`Invalid topic at stage ${index + 1}, topic ${tIndex + 1}`);
      }
    });
    
    // Try to fix common URL issues for all resources first
    if (stage.resources) {
      stage.resources.forEach(resource => {
        // Fix URLs missing the protocol
        if (resource.url) {
          if (resource.url.startsWith('www.')) {
            resource.url = 'https://' + resource.url;
            console.log(`Fixed URL format for resource: ${resource.name}, new URL: ${resource.url}`);
          }
          
          // Fix URLs for video resources that might be missing the protocol
          if (resource.type === 'video' && !resource.url.startsWith('http') && 
              (resource.url.includes('youtube.com') || resource.url.includes('youtu.be'))) {
            resource.url = 'https://' + resource.url;
            console.log(`Fixed video URL format: ${resource.url}`);
          }
          
          // Try to fix common YouTube URL issues
          if (resource.type === 'video' && 
              (resource.url.includes('youtube.com') || resource.url.includes('youtu.be'))) {
            // Fix incomplete YouTube URLs
            if (resource.url.includes('youtube.com/watch') && !resource.url.includes('?v=')) {
              const match = resource.url.match(/youtube\.com\/watch\/([\w-]+)/i);
              if (match && match[1]) {
                resource.url = `https://www.youtube.com/watch?v=${match[1]}`;
                console.log(`Fixed YouTube URL format: ${resource.url}`);
              }
            }
          }
        }
      });
    }
    
    // Validate resource structure with enhanced URL validation but be more permissive
    stage.resources = stage.resources.filter((resource, rIndex) => {
      // Basic structure validation
      if (!resource.name || !resource.type || !resource.description) {
        console.warn(`Skipping invalid resource at stage ${stage.stage}, resource ${rIndex + 1}: missing name, type, or description`);
        stageValidation.invalidResources++;
        stageValidation.invalidReasons.missingFields = (stageValidation.invalidReasons.missingFields || 0) + 1;
        invalidResources++;
        return false;
      }
      
      // Be more lenient with URLs - if there's no URL or it's empty, we can still keep the resource
      // and add a flag for UI indication
      if (!resource.url) {
        console.warn(`Resource missing URL but keeping it: ${resource.name}`);
        // Flag as having URL issues
        resource.hasInvalidUrl = true;
        validResources++; // Count as valid for now, will be fixed later
        stageValidation.validResources++;
        return true;
      }
      
      // URL validation for video resources
      if (resource.type === 'video') {
        if (!validateVideoResource(resource)) {
          console.warn(`Resource has invalid video URL but keeping it: ${resource.name}, URL: ${resource.url}`);
          // Flag for UI indication but keep the resource
          resource.hasInvalidUrl = true;
          stageValidation.validResources++;
          validResources++;
          return true;
        }
      } else {
        // For non-video resources, do basic URL validation but be more permissive
        if (!isLikelyValidUrl(resource.url)) {
          console.warn(`Resource has invalid URL but keeping it: ${resource.name}, URL: ${resource.url}`);
          // Flag for UI indication
          resource.hasInvalidUrl = true;
          stageValidation.validResources++;
          validResources++;
          return true;
        }
      }
      
      validResources++;
      stageValidation.validResources++;
      return true;
    });
    
    validationDetails.push(stageValidation);
    
    // Ensure we still have enough resources after filtering - be more lenient here
    // Allow as few as 2 resources since we'll add fallbacks later
    if (stage.resources.length < 2) {
      console.error(`Stage ${index + 1} (${stage.stage}) has only ${stage.resources.length} valid resources after validation. Will need to add fallbacks.`);
      // We don't throw an error here anymore, instead we'll add fallbacks later
    }
    
    // Validate project structure
    stage.projects.forEach((project, pIndex) => {
      if (!project.name || !project.description) {
        throw new Error(`Invalid project at stage ${index + 1}, project ${pIndex + 1}`);
      }
      
      // If project has a repository URL, validate it
      if (project.repositoryUrl && !isLikelyValidUrl(project.repositoryUrl)) {
        // Just remove invalid repository URLs rather than failing
        console.warn(`Removing invalid repository URL from project: ${project.name}`);
        delete project.repositoryUrl;
      }
    });
  });
  
  console.log(`Resource validation complete: ${validResources} valid, ${invalidResources} invalid resources filtered out`);
  console.log("Validation details per stage:", JSON.stringify(validationDetails, null, 2));
  
  // Return true to indicate validation completed successfully
  return true;
}

// Function to check if a URL is likely to be valid
function isLikelyValidUrl(url) {
  // If URL is very short, consider it invalid
  if (!url || url.length < 10) {
    return false;
  }
  
  // Check if it's a properly formatted URL
  try {
    new URL(url);
  } catch (e) {
    // If it doesn't parse as a URL but starts with www., let's try to make it valid
    if (url.startsWith('www.')) {
      try {
        new URL('https://' + url);
        return true; // It's probably a URL that's just missing the protocol
      } catch (e2) {
        return false;
      }
    }
    // Check if it might be missing the protocol
    if (!url.startsWith('http') && !url.includes('://')) {
      try {
        new URL('https://' + url);
        // If it parses as a URL with added https://, it's likely valid
        return true;
      } catch (e3) {
        return false;
      }
    }
    return false;
  }

  // Check for placeholder or example URLs
  const placeholderPatterns = [
    'example.com',
    'sample',
    'placeholder',
    'yoursite',
    'domain.com',
    'website.com',
    'www.example',
    'https://example',
    'test.com',
    'mysite',
    'yourwebsite',
    '.test',
    'example.',
    'foo.bar',
    'example/',
    'url-to-',
    'link-to-'
  ];

  // Check if URL contains any placeholder patterns - only for certain patterns
  // This makes the validation more permissive
  for (const pattern of placeholderPatterns) {
    if (url.toLowerCase() === pattern || 
        url.toLowerCase() === 'https://' + pattern || 
        url.toLowerCase() === 'http://' + pattern) {
      return false; // Only reject if it's an exact match to a placeholder
    }
  }

  // Validate against known good domains for technical learning
  const knownGoodDomains = [
    'github.com',
    'stackoverflow.com',
    'medium.com',
    'dev.to',
    'reactjs.org',
    'react.dev',
    'nextjs.org',
    'angular.io',
    'vuejs.org',
    'nodejs.org',
    'developer.mozilla.org',
    'w3schools.com',
    'freecodecamp.org',
    'codecademy.com',
    'udemy.com',
    'coursera.org',
    'pluralsight.com',
    'egghead.io',
    'frontendmasters.com',
    'web.dev',
    'reactrouter.com',
    'redux.js.org',
    'testing-library.com',
    'jestjs.io',
    'typescriptlang.org',
    'overreacted.io',
    'css-tricks.com',
    'blog.logrocket.com',
    'digitalocean.com',
    'geeksforgeeks.org',
    'tutorialspoint.com',
    'javatpoint.com',
    'programiz.com',
    'realpython.com',
    'python.org',
    'djangoproject.com',
    'flask.palletsprojects.com',
    'fullstackopen.com',
    'theodinproject.com',
    'baeldung.com',
    'auth0.com',
    'scotch.io',
    'smashingmagazine.com',
    'sitepoint.com',
    'hashnode.com',
    'learnpython.org',
    'djangogirls.org',
    'graphql.org',
    'apollographql.com',
    'firebase.google.com',
    'aws.amazon.com',
    'docs.microsoft.com',
    'cloud.google.com',
    'vercel.com',
    'railway.app',
    'netlify.com',
    'heroku.com',
    'digitalocean.com',
    'stackblitz.com',
    'codesandbox.io',
    'codepen.io',
    'replit.com',
    'glitch.com',
    'appwrite.io',
    'supabase.com',
    'strapi.io',
    'contentful.com',
    'sanity.io',
    'hasura.io',
    'mongodb.com',
    'javascript.info',
    'expressjs.com',
    'tailwindcss.com',
    'styled-components.com',
    'mui.com',
    'chakra-ui.com',
    'refine.dev',
    'svelte.dev',
    'astro.build',
    'remix.run',
    'trpc.io',
    'prisma.io',
    'vitejs.dev',
    'docs.nestjs.com',
    'learn.microsoft.com',
    'docs.aws.amazon.com',
    'docs.docker.com'
  ];
  
  // If it's a known good domain, increase confidence
  const domainName = new URL(url).hostname;
  const isKnownGoodDomain = knownGoodDomains.some(domain => domainName.includes(domain));
  
  // Accept all URLs from known good domains
  if (isKnownGoodDomain) {
    return true;
  }
  
  // Additional checks for non-known domains
  // Check for file extensions in URLs that wouldn't be valid web pages
  const invalidExtensions = ['.exe', '.zip', '.rar', '.pdf', '.doc', '.xls'];
  for (const ext of invalidExtensions) {
    if (url.toLowerCase().endsWith(ext)) {
      return false;
    }
  }

  return true;
}

// Function to validate video resources specifically
function validateVideoResource(resource) {
  if (!resource.url || typeof resource.url !== 'string') {
    // If no URL is provided, mark for potential fallback rather than rejecting outright
    resource.needsUrlFix = true;
    console.log(`Resource ${resource.name} missing URL, marked for fallback`);
    return true; // Return true to keep the resource, we'll fix it with fallbacks
  }

  // Try to fix common YouTube URL issues
  if (resource.type === 'video') {
    let url = resource.url.toLowerCase();
    
    // Fix URLs missing the protocol
    if (!url.startsWith('http')) {
      if (url.startsWith('www.') || 
          url.includes('youtube.com') || 
          url.includes('youtu.be') ||
          url.includes('vimeo.com')) {
        url = 'https://' + url;
        resource.url = url; // Update the resource URL
        console.log(`Fixed video URL protocol: ${url}`);
      }
    }
    
    // Fix common YouTube URL typos or variations
    if (url.includes('youtube.com/watch') && !url.includes('?v=')) {
      const match = url.match(/youtube\.com\/watch\/([\w-]+)/);
      if (match && match[1]) {
        resource.url = `https://www.youtube.com/watch?v=${match[1]}`;
        console.log(`Fixed YouTube URL format: ${resource.url}`);
      }
    }
    
    // Fix youtu.be URLs
    if (url.includes('youtu.be/')) {
      const match = url.match(/youtu\.be\/([\w-]+)/);
      if (match && match[1]) {
        // Ensure the URL is properly formatted
        resource.url = `https://vimeo.com/${match[1]}`;
        console.log(`Normalized youtu.be URL: ${resource.url}`);
      }
    }
  }

  // If it's not a video type, don't apply video-specific validation
  if (resource.type !== 'video' && !resource.url.includes('youtube') && 
      !resource.url.includes('youtu.be') && !resource.url.includes('vimeo')) {
    return isLikelyValidUrl(resource.url);
  }

  // Check common video platforms
  const url = resource.url.toLowerCase();
  
  // List of known working YouTube videos for various programming topics
  const knownWorkingYouTubeIds = [
    'w7ejDZ8SWv8', // React crash course
    'hQAHSlTtcmY', // Web Dev Simplified React
    'SqcY0GlETPk', // Mosh React
    'Ke90Tje7VS0', // Mosh React Fundamentals
    'LlvBzyy-558', // React Hooks
    '4UZrsTqkcW4', // FreeCodeCamp React
    'bbkBuqC1rU4', // Redux Toolkit
    'pj5N-Khihgc', // React Suspense
    'qySZIzZvZOY', // React performance optimization
    'GjkQxkJLS0Q', // React patterns
    'TQQPAU21ZUw', // React Server Components
    'jS4aFq5-91M', // JavaScript FreeCodeCamp
    'W6NZfCO5SIk', // JavaScript Mosh
    'PkZNo7MFNFg', // JavaScript FreeCodeCamp beginners
    'Bv_5Zv5c-Ts', // JavaScript weird parts
    'ZYb_ZU8LNxs', // Async JavaScript
    '_bYFu9mBnr4', // Python full course
    'rfscVS0vtbw', // Python FreeCodeCamp
    'r-uOLxNrNk8', // Python Django
    'Z1RJmh_OqeA', // Python Flask
    'JL_grHjL3Eo', // Java tutorial  
    'eIrMbAQSU34', // Java Programming Mosh
    'yRpLlJmRo2w', // C Programming
    'KJgsSFOSQv0', // C Programming freeCodeCamp
    'vLnPwxZdW4Y', // C++ freeCodeCamp
    'zOjov-2OZ0E', // Next.js Crash Course
    'bMknfKXIFA8', // React Course freeCodeCamp
    '2-crBg6wpp0', // C# Full Course
    'GhQdlIFylQ8', // C# for beginners
  ];
  
  // If it's YouTube, check if it matches a known working video ID
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    // Extract video ID from URL
    let videoId;
    
    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1];
      if (videoId && videoId.includes('&')) {
        videoId = videoId.split('&')[0];
      }
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1];
      if (videoId && videoId.includes('?')) {
        videoId = videoId.split('?')[0];
      }
    }
    
    // Check if it's one of our known good videos
    if (videoId && knownWorkingYouTubeIds.includes(videoId)) {
      return true;
    }
    
    // If not a known video, still check if it's a valid format
    const validFormat = /youtube\.com\/watch\?v=[\w-]+/.test(url) || 
                       /youtu\.be\/[\w-]+/.test(url) ||
                       /youtube\.com\/playlist\?list=[\w-]+/.test(url);
                       
    // Allow videos from well-known educational channels
    const knownChannels = [
      'traversymedia',
      'freecodecamp',
      'academind',
      'webdevsimplified',
      'fireship',
      'netninja',
      'programmingwithmosh',
      'codevolution',
      'techworldwithnana',
      'reactjs',
      'hitesh',
      'kalkicode',
      'cs50',
      'harvarduniversity',
      'mitocw',
      'stanfordonline',
      'thenewboston',
      'edureka',
      'simplilearn',
      'sentdex',
      'csdojo',
      'javascriptmastery',
      'developedbyed',
      'techworld',
      'learncode.academy',
      'learnwebcode',
      'codewithmosh',
      'benawad',
      'derekbanas',
      'codingentrepreneurs',
      'cleverprogrammer',
      'techwithtim',
      'codingphase',
      'devslopes',
      'codedamn',
      'kevinpowell',
      'programminghub',
      'codeevolution',
      'thecodingrain',
      'designcourse'
    ];
    
    const isKnownChannel = knownChannels.some(channel => 
      url.includes(`youtube.com/c/${channel}`) ||
      url.includes(`youtube.com/user/${channel}`) ||
      url.includes(`youtube.com/@${channel}`) ||
      url.includes(`youtube.com/channel/`) && resource.name.toLowerCase().includes(channel)
    );
    
    // Be more permissive - if it looks like a YouTube URL, let it through
    // The user can always check if a specific video is unavailable
    if (validFormat || isKnownChannel) {
      return true;
    }
    
    // If we get here, the YouTube URL format is questionable
    // Rather than removing, we'll mark it for potential replacement
    resource.needsUrlFix = true;
    console.log(`Resource ${resource.name} has questionable YouTube URL: ${url}, marked for potential fallback`);
    return true; // Still return true to keep the resource, will handle with fallbacks if needed
  }
  
  // Vimeo format validation - be more permissive
  if (url.includes('vimeo.com')) {
    // Make sure it has a proper Vimeo ID
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch && vimeoMatch[1]) {
      // Properly format the URL
      resource.url = `https://vimeo.com/${vimeoMatch[1]}`;
      return true;
    } else {
      // Mark for fallback if it doesn't have a proper ID
      resource.needsUrlFix = true;
      return true;
    }
  }

  // For other video platforms, just check if it's likely valid
  return isLikelyValidUrl(resource.url);
}

// Function to enhance roadmap with fallback resources when needed
function enhanceRoadmapWithFallbacks(topic, roadmap) {
  console.log(`Enhancing roadmap for topic: ${topic}`);
  
  // Determine topic category for fallback selection
  let topicCategory = 'general';
  let fallbacksSource;
  
  // Check if it's a React topic
  const isReactTopic = /react/i.test(topic);
  if (isReactTopic) {
    topicCategory = 'react';
    fallbacksSource = reactFallbackResources;
    console.log("Using React-specific fallbacks");
  } else {
    // For non-React topics, detect the category from the topic string
    for (const [category, pattern] of Object.entries(topicDetectors)) {
      if (pattern.test(topic)) {
        topicCategory = category;
        console.log(`Detected topic category: ${topicCategory}`);
        break;
      }
    }
    
    // Use general fallback resources for the detected topic category
    if (generalFallbackResources[topicCategory]) {
      fallbacksSource = generalFallbackResources[topicCategory];
      console.log(`Using fallbacks for ${topicCategory}`);
    } else {
      // Default to JavaScript fallbacks if no specific category is found
      fallbacksSource = generalFallbackResources.javascript;
      console.log("No specific fallbacks found, using JavaScript fallbacks as default");
    }
  }
  
  // Fix topic titles to remove "and" prefixes
  roadmap.forEach(stage => {
    // Fix topic titles if they start with "and"
    if (stage.topics) {
      stage.topics.forEach(topic => {
        if (topic.name && topic.name.startsWith("and ")) {
          topic.name = topic.name.substring(4); // Remove "and " prefix
        }
      });
    }
    
    // Calculate how many resources we should replace with fallbacks
    const stageLevel = stage.stage.toLowerCase();
    let fallbacks;
    let fallbackProjects;
    
    // Map stage to fallback category
    if (stageLevel.includes("beginner")) {
      fallbacks = isReactTopic ? reactFallbackResources.beginner : 
                 (fallbacksSource && fallbacksSource.beginner) || generalFallbackResources.javascript.beginner;
      fallbackProjects = isReactTopic ? reactFallbackProjects?.beginner : 
                        genericFallbackProjects.beginner;
    } else if (stageLevel.includes("intermediate")) {
      fallbacks = isReactTopic ? reactFallbackResources.intermediate : 
                 (fallbacksSource && fallbacksSource.intermediate) || generalFallbackResources.javascript.intermediate;
      fallbackProjects = isReactTopic ? reactFallbackProjects?.intermediate : 
                        genericFallbackProjects.intermediate;
    } else if (stageLevel.includes("advanced")) {
      fallbacks = isReactTopic ? reactFallbackResources.advanced : 
                 (fallbacksSource && fallbacksSource.advanced) || generalFallbackResources.javascript.advanced;
      fallbackProjects = isReactTopic ? reactFallbackProjects?.advanced : 
                        genericFallbackProjects.advanced;
    } else if (stageLevel.includes("expert")) {
      fallbacks = isReactTopic ? reactFallbackResources.expert : 
                 (fallbacksSource && fallbacksSource.expert) || generalFallbackResources.javascript.expert;
      fallbackProjects = isReactTopic ? reactFallbackProjects?.expert : 
                        genericFallbackProjects.expert;
    }
    
    // If we have fallbacks for this stage
    if (fallbacks && stage.resources) {
      // Count current valid resources
      console.log(`Stage ${stage.stage}: ${stage.resources.length} resources before enhancement`);
      
      // First, replace any resources with invalid URLs
      stage.resources.forEach((resource, idx) => {
        // Check if this resource should be replaced
        const shouldReplace = resource.hasInvalidUrl || 
                              resource.needsUrlFix ||
                              !resource.url ||
                              (resource.url && !isLikelyValidUrl(resource.url));
        
        if (shouldReplace) {
          // Find a suitable fallback that isn't already in the list
          let replacementFound = false;
          
          for (const fallback of fallbacks) {
            const isDuplicate = stage.resources.some(r => 
              r.url === fallback.url || r.name === fallback.name
            );
            
            if (!isDuplicate) {
              // Replace the problematic resource with a fallback
              console.log(`Replacing resource with invalid URL: ${resource.name} -> ${fallback.name}`);
              stage.resources[idx] = {
                ...fallback,
                isFallback: true,
                replacedOriginal: resource.name // Keep track of what was replaced
              };
              replacementFound = true;
              break;
            }
          }
          
          // If no replacement was found, keep the original but mark it clearly
          if (!replacementFound) {
            stage.resources[idx].isFallback = false;
            stage.resources[idx].hasInvalidUrl = true;
            stage.resources[idx].description = `${resource.description} (Note: This resource may not be available)`;
          }
        }
      });
      
      // Then, check if we need to add more resources to reach 5
      if (stage.resources.length < 5) {
        // Calculate how many we need to add
        const neededResources = 5 - stage.resources.length;
        console.log(`Adding ${neededResources} additional fallback resources for ${stage.stage}`);
        
        // Add fallback resources up to the number we need
        let addedCount = 0;
        for (const fallbackResource of fallbacks) {
          if (addedCount >= neededResources) break;
          
          // Check if this resource is already in the list
          const isDuplicate = stage.resources.some(resource => 
            resource.url === fallbackResource.url || 
            resource.name === fallbackResource.name
          );
          
          if (!isDuplicate) {
            // Add as fallback resource
            const enhancedResource = {
              ...fallbackResource,
              isFallback: true
            };
            stage.resources.push(enhancedResource);
            console.log(`Added fallback resource: ${fallbackResource.name}`);
            addedCount++;
          }
        }
      }
      
      // Also replace any resources that don't have a "valid" URL format with good fallbacks
      // This ensures that even non-URL issues are addressed (e.g., resources with URLs but to sites that don't exist)
      const maxFallbackReplacements = Math.min(2, Math.floor(stage.resources.length / 2));
      let replacementsMade = 0;
      
      stage.resources.forEach((resource, idx) => {
        // Only replace a limited number of resources to maintain topic relevance
        if (!resource.isFallback && replacementsMade < maxFallbackReplacements) {
          // Always include at least one verified resource per stage for reliability
          const shouldReplace = replacementsMade === 0 || Math.random() < 0.3; // 30% chance for additional replacements
          
          if (shouldReplace) {
            // Find a suitable fallback that isn't already in the list
            for (const fallback of fallbacks) {
              const isDuplicate = stage.resources.some(r => 
                r.url === fallback.url || r.name === fallback.name
              );
              
              if (!isDuplicate) {
                // Replace with a high-quality fallback
                console.log(`Adding verified fallback resource to improve quality: ${fallback.name}`);
                stage.resources[idx] = {
                  ...fallback,
                  isFallback: true
                };
                replacementsMade++;
                break;
              }
            }
          }
        }
      });
      
      // Ensure we have at least 2 valid projects
      if (fallbackProjects && stage.projects && stage.projects.length < 2) {
        const neededProjects = 2 - stage.projects.length;
        console.log(`Adding ${neededProjects} fallback projects for ${stage.stage}`);
        
        for (let i = 0; i < Math.min(neededProjects, fallbackProjects?.length || 0); i++) {
          const fallbackProject = fallbackProjects[i];
          if (!fallbackProject) continue;
          
          const isDuplicate = stage.projects.some(project => 
            project.name === fallbackProject.name
          );
          
          if (!isDuplicate) {
            // Mark as fallback project
            const enhancedProject = {
              ...fallbackProject,
              isFallback: true
            };
            stage.projects.push(enhancedProject);
            console.log(`Added fallback project: ${fallbackProject.name}`);
          }
        }
      }
      
      console.log(`Stage ${stage.stage} now has ${stage.resources.length} resources after enhancement`);
    } else {
      console.log(`No fallbacks available for stage ${stage.stage} or category ${topicCategory}`);
    }
  });
  
  return roadmap;
}
