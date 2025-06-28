const {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} = require("@google/generative-ai");
import { NextResponse } from "next/server";
import { geminiApiKeyManager } from "@/lib/utils";

// Update Gemini API key to use NEXT_PUBLIC_ prefix for client-side access
const apiKey =
  process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(apiKey);

// Get the generative model instance, specifying "gemini-1.5-flash"
const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
});

// Configure generation parameters for the model
const generationConfig = {
  temperature: 0.7, // Controls randomness: lower for more deterministic, higher for more creative
  topP: 0.95, // Nucleus sampling: filters tokens by cumulative probability
  topK: 64, // Top-k sampling: filters tokens by top k highest probabilities
  maxOutputTokens: 2048, // Maximum number of tokens to generate in the response
  responseMimeType: "application/json", // Requesting JSON output for structured data
};

// Define safety settings to block harmful content
const safetySettings = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
];

export const chatSession = model.startChat({
  generationConfig,
  safetySettings,
});

export async function POST(request) {
  try {
    const { topic } = await request.json();
    if (!topic) {
      return NextResponse.json({ error: "Missing topic" }, { status: 400 });
    }
    const apiKeys = geminiApiKeyManager.getAllKeys();
    if (apiKeys.length === 0) {
      return NextResponse.json(
        { error: "No Gemini API keys configured" },
        { status: 500 }
      );
    }
    let lastError = null;
    for (let attempt = 0; attempt < apiKeys.length; attempt++) {
      const currentKey = geminiApiKeyManager.getNextKey();
      try {
        const genAI = new GoogleGenerativeAI(currentKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `Generate 10 technical interview questions and answers for the topic: ${topic}. Return ONLY a JSON array of objects with 'question' and 'answer' fields. Do not include any other text.`;
        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();
        let formattedText = text.trim();
        if (!formattedText.startsWith("[")) {
          const jsonMatch = formattedText.match(/\[.*\]/s);
          if (jsonMatch) {
            formattedText = jsonMatch[0];
          } else {
            throw new Error("Could not find valid JSON array in response");
          }
        }
        let questions;
        try {
          questions = JSON.parse(formattedText);
        } catch (parseError) {
          throw new Error(`Invalid JSON received: ${parseError.message}`);
        }
        if (!Array.isArray(questions)) {
          throw new Error("Response is not a JSON array");
        }
        return NextResponse.json({ questions });
      } catch (error) {
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        lastError = error;
      }
    }
    return NextResponse.json(
      {
        error:
          "Failed to generate interview questions after trying all API keys",
        details: lastError?.message,
      },
      { status: 500 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate interview questions", details: error.message },
      { status: 500 }
    );
  }
}
