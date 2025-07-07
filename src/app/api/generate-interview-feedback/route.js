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
    // Look for the complete object
    let startIdx = text.indexOf('{');
    let endIdx = text.lastIndexOf('}');
    if (startIdx >= 0 && endIdx > startIdx) {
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
    } else {
      throw new Error("Could not extract complete JSON object");
    }
  } catch (e) {
    console.error('JSON Cleanup Error:', e);
    throw e;
  }
};

export async function POST(request) {
  try {
    const { question, answer, userInfo, userId } = await request.json();
    
    if (!question || !answer) {
      return NextResponse.json({ error: "Missing question or answer" }, { status: 400 });
    }
    
    console.log("Generating feedback for:", { question: question.substring(0, 50) + "..." });
    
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
      console.log(`Trying API key ${currentKey.substring(0, 10)}... for interview feedback`);
      
      try {
        const genAI = new GoogleGenerativeAI(currentKey, { apiVersion: 'v1' });
        const model = genAI.getGenerativeModel({
          model: "gemini-1.5-flash",
          generationConfig: {
            temperature: 0.4, // Lower for more consistent scoring
            maxOutputTokens: 2048,
            topK: 40,
            topP: 0.95,
          },
        });
        
        // Create a more structured prompt for reliable feedback
        const userContext = userInfo ? 
          `\nContext: The candidate is interviewing for a ${userInfo.position} position with ${userInfo.experience} years of experience. Tech stack: ${userInfo.techStack}.` : 
          '';
          
        const prompt = `You are a senior technical interviewer tasked with critically evaluating a candidate's answer. Be strict and precise in your assessment. ${userContext}

Question: ${question}

Expected answer: ${answer}

Candidate's answer: ${answer}

Evaluate the answer with the following criteria:
1. Technical Accuracy: Is the answer technically correct and complete? Penalize severely for wrong concepts or unnecessary information.
2. Relevance: Does the answer directly address the question? Deduct points for irrelevant information.
3. Depth of Knowledge: Does the answer demonstrate proper understanding or just surface-level knowledge?
4. Code Quality & Best Practices (if applicable): Are coding standards and best practices followed?

Return ONLY a JSON object with these exact fields:
{
  "communicationSkills": <score 0-100, consider clarity and structured presentation>,
  "technicalKnowledge": <score 0-100, be strict on technical accuracy and depth>,
  "problemSolving": <score 0-100, evaluate approach and efficiency>,
  "culturalRoleFit": <score 0-100>,
  "feedback": "<detailed critical feedback highlighting technical inaccuracies, irrelevant points, and areas for improvement>"
}

Important: Be very strict with scoring. If the answer contains technical inaccuracies or unnecessary information, the technical score should reflect that severely. A perfect score should only be given for technically perfect answers.`;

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
            const feedbackData = JSON.parse(cleanedJson);
            
            // Validate required fields
            const requiredFields = [
              "communicationSkills", 
              "technicalKnowledge", 
              "problemSolving", 
              "culturalRoleFit", 
              "feedback"
            ];
            
            const missingFields = requiredFields.filter(field => 
              !Object.prototype.hasOwnProperty.call(feedbackData, field) || 
              (typeof feedbackData[field] === 'number' && (feedbackData[field] < 0 || feedbackData[field] > 100))
            );
            
            if (missingFields.length > 0) {
              throw new Error(`Missing or invalid fields: ${missingFields.join(', ')}`);
            }
            
            // Calculate average rating
            const scores = [
              feedbackData.communicationSkills, 
              feedbackData.technicalKnowledge, 
              feedbackData.problemSolving, 
              feedbackData.culturalRoleFit
            ];
            
            const averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
            feedbackData.rating = Math.round(averageScore);
            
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
            
            return NextResponse.json({ feedback: feedbackData });
          } catch (error) {
            logErrorDetails(`Retry ${retry + 1}`, error, {
              keyLength: currentKey.length,
              retry: retry + 1
            });
            retryError = error;
          }
        }
        
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        console.log(`Marking API key ${currentKey.substring(0, 10)}... as failed after 3 retries`);
        lastError = retryError || new Error("Failed to generate feedback with this key after multiple attempts");
      } catch (error) {
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        console.error(`API key ${currentKey.substring(0, 10)}... failed:`, error.message);
        lastError = error;
      }
    }
    
    return NextResponse.json(
      {
        error: "Failed to generate interview feedback after trying all API keys",
        details: process.env.NODE_ENV === 'development' ? lastError?.message : undefined,
      },
      { status: 500 }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: "Failed to generate interview feedback", details: error.message },
      { status: 500 }
    );
  }
}
