import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { geminiApiKeyManager } from "@/lib/utils";
import { deleteUserAnswersAfterFeedback } from "@/lib/cleanup-utils";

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
    // Look for JSON object pattern
    let startIdx = text.indexOf('{');
    let endIdx = text.lastIndexOf('}');
    
    if (startIdx < 0 || endIdx < 0 || endIdx <= startIdx) {
      throw new Error("Could not extract complete JSON object");
    }
    
    let jsonText = text.substring(startIdx, endIdx + 1);
    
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
    const { question, userAnswer, userId } = requestBody;
    
    if (!question || !userAnswer) {
      return NextResponse.json({ error: "Missing question or user answer" }, { status: 400 });
    }
    
    console.log("Request body received:", JSON.stringify(requestBody, null, 2));
    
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
      console.log(`Trying API key ${currentKey.substring(0, 10)}... for HR interview feedback`);
      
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
        
        const feedbackPrompt = `You are an AI interviewer analyzing a mock HR interview. Your task is to evaluate the candidate based on structured categories. Be thorough and detailed in your analysis. Don't be lenient with the candidate. If there are mistakes or areas for improvement, point them out.

Please score the candidate from 0 to 100 in the following areas. Do not add categories other than the ones provided:
- Communication Skills: Clarity, articulation, structured responses.
- Technical Knowledge: Understanding of key concepts for the role.
- Problem-Solving: Ability to analyze problems and propose solutions.
- Cultural & Role Fit: Alignment with company values and job role.
- Confidence & Clarity: Confidence in responses, engagement, and clarity.

Question: ${question}
User Answer: ${userAnswer}

Respond ONLY with a valid JSON object in this format:
{
  "communicationSkills": <score>,
  "technicalKnowledge": <score>,
  "problemSolving": <score>,
  "culturalRoleFit": <score>,
  "confidenceClarity": <score>,
  "feedback": "detailed feedback here"
}`;

        let retryError;
        for (let retry = 0; retry < 3; retry++) {
          try {
            if (retry > 0) {
              await delay(Math.pow(2, retry) * 1000);
            }
            
            const result = await model.generateContent({
              contents: [{ role: 'user', parts: [{ text: feedbackPrompt }] }]
            });
            
            const response = await result.response;
            const text = response.text();
            console.log('Raw response start:', text.substring(0, 100));
            
            const cleanedJson = cleanJSONString(text);
            const parsedData = JSON.parse(cleanedJson);
            
            // Validate the response format
            if (!parsedData.feedback || 
                typeof parsedData.communicationSkills !== "number" ||
                typeof parsedData.technicalKnowledge !== "number" ||
                typeof parsedData.problemSolving !== "number" ||
                typeof parsedData.culturalRoleFit !== "number" ||
                typeof parsedData.confidenceClarity !== "number") {
              throw new Error('Response missing required fields');
            }
            
            // Delete user answers after feedback is generated
            if (userId) {
              // After successfully generating feedback, delete the user answers
              try {
                await deleteUserAnswersAfterFeedback(userId);
                console.log(`Successfully deleted user answers for userId: ${userId}`);
              } catch (cleanupError) {
                console.error('Error while cleaning up user answers:', cleanupError);
                // Continue with the response even if cleanup fails
              }
            }
            
            // Return the parsed data
            return NextResponse.json(parsedData);
            
          } catch (error) {
            logErrorDetails(`Retry ${retry + 1}`, error, {
              questionLength: question.length,
              answerLength: userAnswer.length,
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
        error: "Failed to generate HR interview feedback after trying all API keys",
        details: process.env.NODE_ENV === 'development' ? lastError?.message : undefined,
      },
      { status: 500 }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: "Failed to generate HR interview feedback", details: error.message },
      { status: 500 }
    );
  }
}
