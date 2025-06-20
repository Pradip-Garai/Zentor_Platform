import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';
import { geminiApiKeyManager } from '@/lib/utils';

// Will initialize genAI instance with a key from the rotation system

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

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
            temperature: 0.7,
            maxOutputTokens: 2048,
          },
        });

    const prompt = `Create a learning roadmap for ${topic}.
Return ONLY a JSON array following this EXACT structure - no other text:

[
  {
    "stage": "Beginner",
    "description": "Short description",
    "duration": "2-3 weeks",
    "topics": [
      {
        "name": "Topic 1",
        "description": "Topic description"
      }
    ],
    "resources": [
      {
        "name": "Resource name",
        "type": "video/article/course",
        "url": "https://example.com",
        "description": "Resource description"
      }
    ],
    "projects": [
      {
        "name": "Project name",
        "description": "What to build"
      }
    ]
  }
]

Requirements:
1. Exactly 4 stages: Beginner, Intermediate, Advanced, Expert
2. Each stage needs exactly:
   - 3 topics
   - 3 resources (mix of videos and articles)
   - 2 project
3. Use valid URLs
4. Keep descriptions concise
5. Return ONLY the JSON array`;        let retryError;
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
            }

            roadmap.forEach((stage, index) => {
              if (!stage.stage || !stage.description || !stage.duration ||
                  !Array.isArray(stage.topics) || stage.topics.length < 3 ||
                  !Array.isArray(stage.resources) || stage.resources.length < 3 ||
                  !Array.isArray(stage.projects) || stage.projects.length < 1) {
                throw new Error(`Invalid content in stage ${index + 1}`);
              }
            });

            return NextResponse.json({ roadmap });
          } catch (error) {
            console.error(`Retry ${retry + 1} failed:`, error);
            retryError = error;
          }
        }
        
        // If all retries failed with this API key, mark it as failed and try next key
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        lastError = retryError || new Error("Failed to generate content with this key");
      } catch (error) {
        // Mark the current key as failed
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        console.error(`API key ${currentKey.substring(0, 10)}... failed:`, error.message);
        lastError = error;
      }
    }
    
    // All API keys failed
    return NextResponse.json(
      { error: `Failed to generate valid roadmap with any API key: ${lastError?.message}` },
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
