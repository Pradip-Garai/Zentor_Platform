import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { geminiApiKeyManager } from "@/lib/utils";

// Sample industry insights for fallback
const FALLBACK_INSIGHTS = {
  industry: "Technology",
  salaryRanges: [
    { role: "Software Engineer", min: 70000, max: 150000, median: 110000, location: "US" },
    { role: "Data Scientist", min: 80000, max: 160000, median: 120000, location: "US" },
    { role: "Frontend Developer", min: 65000, max: 130000, median: 95000, location: "US" },
    { role: "DevOps Engineer", min: 75000, max: 160000, median: 115000, location: "US" },
    { role: "Product Manager", min: 80000, max: 170000, median: 125000, location: "US" }
  ],
  growthRate: 12.5,
  demandLevel: "HIGH",
  topSkills: ["JavaScript", "Python", "Cloud Computing", "AI/ML", "Data Analysis"],
  marketOutlook: "POSITIVE",
  keyTrends: ["Remote Work", "AI Integration", "Cloud Migration", "Cybersecurity Focus", "DevOps Adoption"],
  recommendedSkills: ["React", "Cloud Services", "Machine Learning", "Data Science", "Containerization"]
};

// Helper to verify authentication
async function verifyAuth() {
  const cookieStore = cookies();
  const token = cookieStore.get("auth_token")?.value;
  
  if (!token) {
    throw new Error("Unauthorized - No token");
  }
  
  try {
    // Simplified auth check - in a real app you'd decode and verify the JWT
    // For now we'll just check if it exists and has expected format
    if (!token || !token.includes('.')) {
      throw new Error("Invalid token format");
    }
    
    return token;
  } catch (error) {
    throw new Error("Unauthorized - Invalid token");
  }
}

export async function POST(request) {
  try {    await verifyAuth();
    
    const { industry } = await request.json();
    
    // Get all available API keys
    const apiKeys = geminiApiKeyManager.getAllKeys();
    if (apiKeys.length === 0) {
      console.error("No Gemini API keys configured");
      return NextResponse.json(FALLBACK_INSIGHTS, { status: 200 });
    }
    
    // Try API keys until one succeeds or all fail
    let lastError = null;
    for (let attempt = 0; attempt < apiKeys.length; attempt++) {
      // Get the next API key to try
      const currentKey = geminiApiKeyManager.getNextKey();
      console.log(`Trying API key ${currentKey.substring(0, 10)}... for industry insights`);
      
      try {
        // Initialize Gemini with the current key
        const genAI = new GoogleGenerativeAI(currentKey);
        const model = genAI.getGenerativeModel({
          model: "gemini-1.5-flash"
        });
        
        // Generate insights with Gemini
        const insights = await generateAIInsights(model, industry);
        console.log("Successfully generated industry insights");
        return NextResponse.json(insights, { status: 200 });
      } catch (aiError) {
        // Mark the current key as failed
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        console.error(`API key ${currentKey.substring(0, 10)}... failed for industry insights:`, aiError.message);
        
        // Store the error to return if all keys fail
        lastError = aiError;
      }
    }
      // If all API keys failed, use fallback
    console.error("All API keys failed for industry insights. Using fallback data.");
    return NextResponse.json(FALLBACK_INSIGHTS, { status: 200 });
  } catch (error) {
    console.error("API route error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: error.message.includes("Unauthorized") ? 401 : 500 }
    );
  }
}

async function generateAIInsights(model, industry) {
  const prompt = `
    Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:
    {
      "salaryRanges": [
        { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
      ],
      "growthRate": number,
      "demandLevel": "High" | "Medium" | "Low",
      "topSkills": ["skill1", "skill2"],
      "marketOutlook": "Positive" | "Neutral" | "Negative",
      "keyTrends": ["trend1", "trend2"],
      "recommendedSkills": ["skill1", "skill2"]
    }
    
    IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
    Include at least 5 common roles for salary ranges.
    Growth rate should be a percentage.
    Include at least 5 skills and trends.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    
    // Clean the response text to handle any markdown formatting
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").replace(/```/g, "").trim();
    
    let data;
    try {
      data = JSON.parse(cleanedText);
    } catch (jsonError) {
      console.error("Error parsing AI response as JSON:", jsonError);
      console.log("Raw AI response:", text);
      return FALLBACK_INSIGHTS;
    }
    
    // Convert values to match expected formats
    if (data.demandLevel) {
      // Map "High", "Medium", "Low" to "HIGH", "MEDIUM", "LOW"
      const demandLevelMap = {
        "High": "HIGH",
        "Medium": "MEDIUM", 
        "Low": "LOW"
      };
      data.demandLevel = demandLevelMap[data.demandLevel] || "MEDIUM";
    }
    
    if (data.marketOutlook) {
      // Map "Positive", "Neutral", "Negative" to "POSITIVE", "NEUTRAL", "NEGATIVE"
      const marketOutlookMap = {
        "Positive": "POSITIVE",
        "Neutral": "NEUTRAL",
        "Negative": "NEGATIVE"
      };
      data.marketOutlook = marketOutlookMap[data.marketOutlook] || "NEUTRAL";
    }

    return data;
  } catch (error) {
    console.error("Error generating AI insights:", error);
    return FALLBACK_INSIGHTS;
  }
}