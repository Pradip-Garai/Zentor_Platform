import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY, {
  apiVersion: 'v1'
});

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const cleanJSONString = (text) => {
  try {
    // First try to extract what looks like JSON
    const possibleJson = text.match(/\[\s*{[\s\S]*}\s*\]/);
    if (!possibleJson) {
      throw new Error('No JSON array found in response');
    }

    let jsonText = possibleJson[0];

    // Basic cleanup
    jsonText = jsonText
      .replace(/[\u2018\u2019\u201C\u201D]/g, '"') // Replace smart quotes
      .replace(/\n/g, ' ') // Replace newlines with spaces
      .replace(/\s+/g, ' ') // Collapse multiple spaces
      .replace(/,\s*([\]}])/g, '$1') // Remove trailing commas
      .trim();

    // Validate JSON structure
    const parsed = JSON.parse(jsonText);
    return JSON.stringify(parsed); // Normalize the JSON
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

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash-001",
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
5. Return ONLY the JSON array`;

    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        if (attempt > 0) {
          await delay(Math.pow(2, attempt) * 1000);
        }

        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        });

        const response = await result.response;
        const text = response.text();
        
        console.log('Raw response start:', text.substring(0, 100));

        // Try to parse the cleaned JSON
        const cleanedJson = cleanJSONString(text);
        const roadmap = JSON.parse(cleanedJson);

        // Validate structure
        if (!Array.isArray(roadmap)) {
          throw new Error('Response is not an array');
        }

        if (roadmap.length !== 4) {
          throw new Error(`Expected 4 stages, got ${roadmap.length}`);
        }

        // Basic validation of each stage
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
        console.error(`Attempt ${attempt + 1} failed:`, error);
        lastError = error;
      }
    }

    return NextResponse.json(
      { error: `Failed to generate valid roadmap after 3 attempts: ${lastError.message}` },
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
