import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';
import { geminiApiKeyManager } from '@/lib/utils';

// Will initialize genAI instance with a key from the rotation system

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
    
    // Get all available API keys
    const apiKeys = geminiApiKeyManager.getAllKeys();
    if (apiKeys.length === 0) {
      throw new Error("No Gemini API keys configured");
    }
    
    // Try API keys until one succeeds or all fail
    let lastError = null;
    for (let attempt = 0; attempt < apiKeys.length; attempt++) {
      // Get the next API key to try
      const currentKey = geminiApiKeyManager.getNextKey();
      console.log(`Trying API key ${currentKey.substring(0, 10)}... for roadmap generation`);
      
      try {
        // Initialize Gemini with the current key
        const genAI = new GoogleGenerativeAI(currentKey, {
          apiVersion: 'v1'
        });
          const model = genAI.getGenerativeModel({
          model: "gemini-1.5-flash",
          generationConfig: {
            temperature: 0.5, // Lower temperature for more factual and structured responses
            maxOutputTokens: 4096, // Increased token limit for more detailed content
            topK: 30,
            topP: 0.9,
          },
        });const prompt = `Create a comprehensive learning roadmap for ${topic}.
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
3. Use valid URLs for real, high-quality, and free resources whenever possible
4. Include proper difficulty progression across stages
5. Keep descriptions concise but informative
6. For resources, prioritize:
   - Official documentation
   - Well-known educational platforms
   - Up-to-date content (prefer recent material)
7. For projects, focus on practical applications that reinforce the topics
8. Return ONLY the JSON array`;let retryError;
        for (let retry = 0; retry < 3; retry++) {
          try {
            if (retry > 0) {
              await delay(Math.pow(2, retry) * 1000);
            }

            const result = await model.generateContent({
              contents: [{ role: 'user', parts: [{ text: prompt }] }]
            });

            const response = await result.response;
            const text = response.text();
            
            console.log('Raw response start:', text.substring(0, 100));

            const cleanedJson = cleanJSONString(text);
            const roadmap = JSON.parse(cleanedJson);

            if (!Array.isArray(roadmap)) {
              throw new Error('Response is not an array');
            }

            if (roadmap.length !== 4) {
              throw new Error(`Expected 4 stages, got ${roadmap.length}`);
            }            roadmap.forEach((stage, index) => {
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
              
              // Validate resource structure
              stage.resources.forEach((resource, rIndex) => {
                if (!resource.name || !resource.type || !resource.url || !resource.description) {
                  throw new Error(`Invalid resource at stage ${index + 1}, resource ${rIndex + 1}`);
                }
              });
              
              // Validate project structure
              stage.projects.forEach((project, pIndex) => {
                if (!project.name || !project.description) {
                  throw new Error(`Invalid project at stage ${index + 1}, project ${pIndex + 1}`);
                }
              });
            });

            return NextResponse.json({ roadmap });
          } catch (error) {            logErrorDetails(`Retry ${retry + 1}`, error, {
              topic,
              keyLength: currentKey.length,
              retry: retry + 1
            });
            retryError = error;
          }
        }
          // If all retries failed with this API key, mark it as failed and try next key
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        console.log(`Marking API key ${currentKey.substring(0, 10)}... as failed after ${3} retries`);
        lastError = retryError || new Error("Failed to generate content with this key after multiple attempts");
      } catch (error) {
        // Mark the current key as failed
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        console.error(`API key ${currentKey.substring(0, 10)}... failed:`, error.message);
        lastError = error;
      }
    }
      // All API keys failed
    logErrorDetails("All API keys failed", lastError, { topic });
    return NextResponse.json(
      { 
        error: `Failed to generate a valid roadmap with any API key`,
        message: "Our service is currently experiencing high demand. Please try again in a few minutes.",
        details: process.env.NODE_ENV === 'development' ? lastError?.message : undefined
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
