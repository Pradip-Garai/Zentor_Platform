import { OpenAI } from "openai";
import { NextResponse } from "next/server";
import { groqApiKeyManager } from "@/lib/utils";

export async function POST(request) {
  try {
    const { domainId } = await request.json();
    // Get all available API keys
    const apiKeys = groqApiKeyManager.getAllKeys();
    if (apiKeys.length === 0) {
      throw new Error("No Groq API keys configured");
    }
    let lastError = null;
    for (let attempt = 0; attempt < apiKeys.length; attempt++) {
      const currentKey = groqApiKeyManager.getNextKey();
      console.log(`Trying Groq API key ${currentKey.substring(0, 10)}... (attempt ${attempt + 1}/${apiKeys.length})`);
      const openai = new OpenAI({
        apiKey: currentKey,
        baseURL: 'https://api.groq.com/openai/v1'
      });
      const prompt = `Create a comprehensive learning guide for ${domainId}. Return ONLY a JSON object with the following structure:\n\n{\n  "about": {\n    "overview": "Brief overview of the domain as a medium-length paragraph",\n    "currentTrends": [\n      {\n        "trend": "Name of trend 1",\n        "description": "Detailed description of the trend",\n        "impact": "Industry impact and adoption"\n      },\n      {\n        "trend": "Name of trend 2",\n        "description": "...",\n        "impact": "..."\n      }\n    ],\n    "keyFeatures": [\n      {\n        "feature": "Key feature 1",\n        "description": "Description of the feature"\n      },\n      {\n        "feature": "Key feature 2",\n        "description": "..."\n      }\n    ],\n    "industryAdoption": "Current state of industry adoption",\n    "futureOutlook": "Future prospects and potential developments"\n  },\n  "roadmap": [\n    {\n      "topic": "Main topic 1",\n      "subtopics": ["Subtopic 1", "Subtopic 2", "Subtopic 3"]\n    },\n    {\n      "topic": "Main topic 2",\n      "subtopics": ["..."]\n    }\n  ],\n  "resources": [\n    {\n      "title": "Resource title 1",\n      "type": "Course/Book/Website/Documentation",\n      "link": "URL or description"\n    },\n    {\n      "title": "Resource title 2",\n      "type": "...",\n      "link": "..."\n    }\n  ],\n  "projects": [\n    {\n      "title": "Project name 1",\n      "difficulty": "Beginner/Intermediate/Advanced",\n      "description": "Project description"\n    },\n    {\n      "title": "Project name 2",\n      "difficulty": "...",\n      "description": "..."\n    }\n  ],\n  "interview": [\n    {\n      "question": "Interview question 1?",\n      "answer": "Detailed answer to the question"\n    },\n    {\n      "question": "Interview question 2?",\n      "answer": "..."\n    }\n  ]\n}\n\nInclude exactly:\n- 1 'about' section with all subsections\n- 5-7 roadmap topics, each with 3-5 subtopics\n- 6 resources\n- 5 projects (2 beginner, 2 intermediate, 1 advanced)\n- 10 interview questions with answers\n\nMake the response a valid JSON object. Do not include any other text or explanations outside the JSON.`;
      try {
        const result = await openai.chat.completions.create({
          model: "llama3-70b-8192",
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.5,
          max_tokens: 4096,
          top_p: 0.9,
        });
        const text = result.choices[0].message.content;
        if (!text) {
          throw new Error("Empty response from Groq API");
        }
        console.log(`Raw response from Groq API for ${domainId}, length: ${text.length} chars`);
        let formattedText = text.trim();
        if (!formattedText.startsWith('{')) {
          const jsonMatch = formattedText.match(/[{][\s\S]*[}]/);
          if (jsonMatch) {
            formattedText = jsonMatch[0];
          } else {
            throw new Error("Could not find valid JSON in response");
          }
        }
        try {
          const content = JSON.parse(formattedText);
          console.log(`Successfully generated ALL content for ${domainId} with Groq API key ${currentKey.substring(0, 10)}...`);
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
        groqApiKeyManager.markKeyAsFailed(currentKey);
        console.error(`Groq API key ${currentKey.substring(0, 10)}... failed:`, error.message);
        lastError = error;
      }
    }
    console.error(`All Groq API keys failed for ${domainId}. Last error:`, lastError);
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
