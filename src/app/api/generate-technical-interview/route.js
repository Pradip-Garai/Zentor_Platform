import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { geminiApiKeyManager } from "@/lib/utils";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const logErrorDetails = (phase, error, details = {}) => {
  console.error(`------- ERROR IN ${phase} -------`);
  console.error(`Message: ${error.message}`);
  if (error.stack) {
    console.error(`Stack: ${error.stack.split("\n")[0]}`);
  }
  if (Object.keys(details).length > 0) {
    console.error("Additional details:");
    for (const [key, value] of Object.entries(details)) {
      console.error(`  ${key}: ${typeof value === "object" ? JSON.stringify(value) : value}`);
    }
  }
  console.error("------- END ERROR INFO -------");
};

const cleanJSONString = (text) => {
  try {
    // Try to find either an array [...] or an object {...}
    const arrayMatch = text.match(/\[\s*{[\s\S]*}\s*\]/);
    const objectMatch = text.match(/\{\s*"[\s\S]*"\s*:/);
    
    let jsonText;
    if (arrayMatch) {
      jsonText = arrayMatch[0]; // Array format for questions
    } else if (objectMatch) {
      // Look for the complete object
      let startIdx = text.indexOf('{');
      let endIdx = text.lastIndexOf('}');
      if (startIdx >= 0 && endIdx > startIdx) {
        jsonText = text.substring(startIdx, endIdx + 1);
      } else {
        throw new Error("Could not extract complete JSON object");
      }
    } else {
      throw new Error("No valid JSON found in response");
    }
    
    // Clean up the extracted JSON
    jsonText = jsonText
      .replace(/[\u2018\u2019\u201C\u201D]/g, '"')
      .replace(/\n/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/,\s*([\]}])/g, '$1')
      .trim();
      
    // Validate by parsing
    const parsed = JSON.parse(jsonText);
    return JSON.stringify(parsed);
  } catch (e) {
    console.error('JSON Cleanup Error:', e);
    throw e;
  }
};

export async function POST(request) {
  try {
    const requestBody = await request.json();
    const { topic, numQuestions, isForFeedback } = requestBody;
    if (!topic) {
      return NextResponse.json({ error: "Missing topic" }, { status: 400 });
    }
    
    // Debug logging to check received values
    console.log("Request body received:", JSON.stringify(requestBody, null, 2));
    console.log("Topic:", topic);
    console.log("NumQuestions (raw):", numQuestions);
    console.log("IsForFeedback:", isForFeedback);
    
    // Default to 5 if not provided or invalid
    // More robust parsing to handle strings, numbers or falsy values
    const parsedNum = numQuestions !== undefined && numQuestions !== null ? parseInt(numQuestions, 10) : NaN;
    const nQuestions = !isNaN(parsedNum) && parsedNum > 0 ? parsedNum : 5;
    console.log("nQuestions (processed):", nQuestions);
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
      console.log(`Trying API key ${currentKey.substring(0, 10)}... for technical interview generation`);
      try {
        const genAI = new GoogleGenerativeAI(currentKey, { apiVersion: 'v1' });
        const model = genAI.getGenerativeModel({
          model: "gemini-1.5-flash",
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
            topK: 64,
            topP: 0.95,
          },
        });
        // Different prompt based on request type
        const prompt = isForFeedback 
          ? topic // For feedback, use the provided prompt directly
          : `Generate ${nQuestions} technical interview questions and answers for the topic: ${topic}. Return ONLY a JSON array of objects with 'question' and 'answer' fields. Do not include any other text.`;
        let retryError;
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
            const parsedData = JSON.parse(cleanedJson);
            
            // Handle feedback format differently
            if (isForFeedback) {
              // If it's feedback, we'll return the parsed JSON directly
              // This could be a single object or an array with feedback details
              console.log("Returning feedback format:", parsedData);
              return NextResponse.json({ questions: parsedData });
            } 
            
            // For questions format, validate as before
            if (!Array.isArray(parsedData)) {
              throw new Error('Response is not a JSON array');
            }
            if (parsedData.length !== nQuestions) {
              throw new Error(`Expected ${nQuestions} questions, got ${parsedData.length}`);
            }
            parsedData.forEach((q, idx) => {
              if (!q.question || !q.answer) {
                throw new Error(`Invalid question object at index ${idx + 1}`);
              }
            });
            return NextResponse.json({ questions: parsedData });
          } catch (error) {
            logErrorDetails(`Retry ${retry + 1}`, error, {
              topic,
              numQuestions: nQuestions,
              keyLength: currentKey.length,
              retry: retry + 1
            });
            retryError = error;
          }
        }
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        console.log(`Marking API key ${currentKey.substring(0, 10)}... as failed after 3 retries`);
        lastError = retryError || new Error("Failed to generate content with this key after multiple attempts");
      } catch (error) {
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        console.error(`API key ${currentKey.substring(0, 10)}... failed:`, error.message);
        lastError = error;
      }
    }
    return NextResponse.json(
      {
        error: "Failed to generate interview questions after trying all API keys",
        details: process.env.NODE_ENV === 'development' ? lastError?.message : undefined,
      },
      { status: 500 }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: "Failed to generate interview questions", details: error.message },
      { status: 500 }
    );
  }
}
