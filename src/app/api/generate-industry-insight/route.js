import { NextResponse } from "next/server";
import { groqApiKeyManager } from "@/lib/utils";
import { OpenAI } from "openai";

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

// Helper to clean and parse JSON from Groq response
function cleanJSONString(text) {
  try {
    let startIdx = text.indexOf('{');
    let endIdx = text.lastIndexOf('}');
    if (startIdx < 0 || endIdx < 0 || endIdx <= startIdx) {
      throw new Error("Could not extract complete JSON object");
    }
    let jsonText = text.substring(startIdx, endIdx + 1);
    jsonText = jsonText
      .replace(/[\u2018\u2019\u201C\u201D]/g, '"')
      .replace(/```(?:json)?\n?/g, "")
      .replace(/```/g, "")
      .replace(/\n/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/,\s*([\]}])/g, '$1')
      .trim();
    const parsed = JSON.parse(jsonText);
    return parsed;
  } catch (e) {
    console.error('JSON Cleanup Error:', e);
    throw e;
  }
}

export async function POST(request) {
  try {
    const { industry } = await request.json();
    const apiKeys = groqApiKeyManager.getAllKeys();
    if (apiKeys.length === 0) {
      console.error("No Groq API keys configured");
      return NextResponse.json(FALLBACK_INSIGHTS, { status: 200 });
    }
    let lastError = null;
    for (let attempt = 0; attempt < apiKeys.length; attempt++) {
      const currentKey = groqApiKeyManager.getNextKey();
      console.log(`Trying Groq API key ${currentKey.substring(0, 10)}... for industry insights`);
      try {
        const openai = new OpenAI({
          apiKey: currentKey,
          baseURL: "https://api.groq.com/openai/v1"
        });
        const prompt = `Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:\n{\n  \"salaryRanges\": [\n    { \"role\": \"string\", \"min\": number, \"max\": number, \"median\": number, \"location\": \"string\" }\n  ],\n  \"growthRate\": number,\n  \"demandLevel\": \"High\" | \"Medium\" | \"Low\",\n  \"topSkills\": [\"skill1\", \"skill2\"],\n  \"marketOutlook\": \"Positive\" | \"Neutral\" | \"Negative\",\n  \"keyTrends\": [\"trend1\", \"trend2\"],\n  \"recommendedSkills\": [\"skill1\", \"skill2\"]\n}\nIMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting. Include at least 5 common roles for salary ranges. Growth rate should be a percentage. Include at least 5 skills and trends.`;
        const result = await openai.chat.completions.create({
          model: "llama3-70b-8192",
          messages: [
            { role: "system", content: "You are a helpful assistant." },
            { role: "user", content: prompt }
          ],
          temperature: 0.5,
          max_tokens: 2048
        });
        const text = result.choices[0]?.message?.content || "";
        let data;
        try {
          data = cleanJSONString(text);
        } catch (jsonError) {
          console.error("Error parsing Groq response as JSON:", jsonError);
          console.log("Raw Groq response:", text);
          return NextResponse.json(FALLBACK_INSIGHTS, { status: 200 });
        }
        // Convert values to match expected formats
        if (data.demandLevel) {
          const demandLevelMap = {
            "High": "HIGH",
            "Medium": "MEDIUM",
            "Low": "LOW"
          };
          data.demandLevel = demandLevelMap[data.demandLevel] || "MEDIUM";
        }
        if (data.marketOutlook) {
          const marketOutlookMap = {
            "Positive": "POSITIVE",
            "Neutral": "NEUTRAL",
            "Negative": "NEGATIVE"
          };
          data.marketOutlook = marketOutlookMap[data.marketOutlook] || "NEUTRAL";
        }
        return NextResponse.json(data, { status: 200 });
      } catch (aiError) {
        groqApiKeyManager.markKeyAsFailed(currentKey);
        console.error(`Groq API key ${currentKey.substring(0, 10)}... failed for industry insights:`, aiError.message);
        lastError = aiError;
      }
    }
    // If all API keys failed, use fallback
    console.error("All Groq API keys failed for industry insights. Using fallback data.");
    return NextResponse.json(FALLBACK_INSIGHTS, { status: 200 });
  } catch (error) {
    console.error("API route error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}