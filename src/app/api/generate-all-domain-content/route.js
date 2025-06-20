import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { geminiApiKeyManager } from "@/lib/utils";

export async function POST(request) {
  try {
    const { domainId } = await request.json();
    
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
      console.log(`Trying API key ${currentKey.substring(0, 10)}... (attempt ${attempt + 1}/${apiKeys.length})`);
      const genAI = new GoogleGenerativeAI(currentKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      // Single prompt to generate ALL content for the domain at once
      const prompt = `Create a comprehensive learning guide for ${domainId}. Return ONLY a JSON object with the following structure:

      {
        "about": {
          "overview": "Brief overview of the domain as a medium-length paragraph",
          "currentTrends": [
            {
              "trend": "Name of trend 1",
              "description": "Detailed description of the trend",
              "impact": "Industry impact and adoption"
            },
            {
              "trend": "Name of trend 2",
              "description": "...",
              "impact": "..."
            }
          ],
          "keyFeatures": [
            {
              "feature": "Key feature 1",
              "description": "Description of the feature"
            },
            {
              "feature": "Key feature 2",
              "description": "..."
            }
          ],
          "industryAdoption": "Current state of industry adoption",
          "futureOutlook": "Future prospects and potential developments"
        },
        "roadmap": [
          {
            "topic": "Main topic 1",
            "subtopics": ["Subtopic 1", "Subtopic 2", "Subtopic 3"]
          },
          {
            "topic": "Main topic 2",
            "subtopics": ["..."]
          }
        ],
        "resources": [
          {
            "title": "Resource title 1",
            "type": "Course/Book/Website/Documentation",
            "link": "URL or description"
          },
          {
            "title": "Resource title 2",
            "type": "...",
            "link": "..."
          }
        ],
        "projects": [
          {
            "title": "Project name 1",
            "difficulty": "Beginner/Intermediate/Advanced",
            "description": "Project description"
          },
          {
            "title": "Project name 2",
            "difficulty": "...",
            "description": "..."
          }
        ],
        "interview": [
          {
            "question": "Interview question 1?",
            "answer": "Detailed answer to the question"
          },
          {
            "question": "Interview question 2?",
            "answer": "..."
          }
        ]
      }

      Include exactly:
      - 1 'about' section with all subsections
      - 5-7 roadmap topics, each with 3-5 subtopics
      - 6 resources
      - 5 projects (2 beginner, 2 intermediate, 1 advanced)
      - 10 interview questions with answers

      Make the response a valid JSON object. Do not include any other text or explanations outside the JSON.`;
      
      try {
        const result = await model.generateContent(prompt);
        
        if (!result || !result.response) {
          throw new Error("No response from Gemini API");
        }

        const text = result.response.text();
        
        if (!text) {
          throw new Error("Empty response from Gemini API");
        }

        console.log(`Raw response from Gemini API for ${domainId}, length: ${text.length} chars`);
        
        let formattedText = text.trim();
        
        if (!formattedText.startsWith('{')) {
          const jsonMatch = formattedText.match(/[{][\s\S]*[}]/);
          if (jsonMatch) {
            formattedText = jsonMatch[0];
          } else {
            throw new Error("Could not find valid JSON in response");
          }
        }

        // Try to parse the JSON
        try {
          const content = JSON.parse(formattedText);
          console.log(`Successfully generated ALL content for ${domainId} with API key ${currentKey.substring(0, 10)}...`);
          
          // Validate the structure - ensure all expected sections are present
          if (!content.about || !content.roadmap || !content.resources || 
              !content.projects || !content.interview) {
            throw new Error("Response is missing required sections");
          }
          
          return NextResponse.json({ content });
        } catch (parseError) {
          console.error("JSON parsing error:", parseError);
          throw new Error(`Invalid JSON received: ${parseError.message}`);
        }
      } catch (error) {
        // Mark the current key as failed
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        console.error(`API key ${currentKey.substring(0, 10)}... failed:`, error.message);
            
        // Store the error to return if all keys fail
        lastError = error;
      }
    }
    
    // If we get here, all API keys have failed
    console.error(`All API keys failed for ${domainId}. Last error:`, lastError);
    return NextResponse.json({
      error: "Failed to generate content after trying all API keys",
      message: lastError?.message || "All API keys exceeded quota or failed"
    }, { status: 500 });
  } catch (error) {
    console.error("Error generating content:", error);
    return NextResponse.json({
      error: "Failed to generate content",
      message: error.message || "Unknown error occurred"
    }, { status: 500 });
  }
}
