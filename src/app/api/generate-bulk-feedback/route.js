import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { geminiApiKeyManager } from "@/lib/utils";
import { deleteRecordsAfterFeedback } from "@/lib/cleanup-utils";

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
    const { answers, interviewId, userInfo, userId } = await request.json();
    
    if (!answers || answers.length === 0 || !interviewId) {
      return NextResponse.json({ error: "Missing answers or interviewId" }, { status: 400 });
    }
    
    console.log("Generating bulk feedback for interview:", interviewId, "with", answers.length, "answers");
    
    const apiKeys = geminiApiKeyManager.getAllKeys();
    if (apiKeys.length === 0) {
      return NextResponse.json(
        { error: "No Gemini API keys configured" },
        { status: 500 }
      );
    }
    
    // First attempt to generate a comprehensive feedback summary for all answers
    let feedbackResults = [];
    let lastError = null;
    
    for (let attempt = 0; attempt < apiKeys.length; attempt++) {
      const currentKey = geminiApiKeyManager.getNextKey();
      console.log(`Trying API key ${currentKey.substring(0, 10)}... for bulk interview feedback`);
      
      try {
        const genAI = new GoogleGenerativeAI(currentKey, { apiVersion: 'v1' });
        const model = genAI.getGenerativeModel({
          model: "gemini-1.5-flash",
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 2048,
            topK: 40,
            topP: 0.95,
          },
        });
        
        // Create a consolidated prompt with all Q&As
        const userContext = userInfo ? 
          `\nContext: The candidate is interviewing for a ${userInfo.position} position with ${userInfo.experience} years of experience. Tech stack: ${userInfo.techStack}.` : 
          '';
          
        let allQuestionsAndAnswers = answers.map((a, index) => 
          `Question ${index + 1}: ${a.question}\nCandidate's Answer ${index + 1}: ${a.userAnswer}`
        ).join('\n\n');
        
        const comprehensivePrompt = `You are an experienced technical interviewer evaluating a candidate's interview responses. 

${allQuestionsAndAnswers}

Provide a single, comprehensive evaluation of the candidate's overall performance based on all answers. Do not evaluate each question individually, but analyze their overall skills and competencies.

IMPORTANT: 
1. Write in plain text only - do NOT use markdown, asterisks, bold, or section headers like "**Strengths:**".
2. Provide a cohesive narrative covering:
   - Strengths: Begin with "Strengths:" and list what the candidate did well
   - Areas for Improvement: Begin with "Areas for improvement:" and provide constructive criticism
   - Recommendations: Begin with "Recommendations:" and offer specific actionable advice
3. Be professional, constructive, and actionable in your feedback.

Return ONLY a JSON object with these exact fields:
{
  "communicationSkills": <overall score 0-100>,
  "technicalKnowledge": <overall score 0-100>,
  "problemSolving": <overall score 0-100>, 
  "culturalRoleFit": <overall score 0-100>,
  "feedback": "<comprehensive feedback in plain text with clear sections for Strengths, Areas for improvement, and Recommendations>"
}`;

        console.log("Generating comprehensive feedback summary...");
        
        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: comprehensivePrompt }] }]
        });
        
        const response = await result.response;
        const text = response.text();
        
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
        
        // Create a single feedback result object
        feedbackResults = [{
          ...feedbackData,
          mockIdRef: interviewId,
          questionCount: answers.length,
          rating: Math.round(averageScore),
          createdAt: new Date().toISOString(),
          isComprehensiveSummary: true
        }];
        
        // Delete user answers after generating feedback
        if (userId) {
          try {
            await deleteUserAnswersAfterFeedback(userId);
            console.log(`Successfully deleted user answers for userId: ${userId}`);
          } catch (cleanupError) {
            console.error('Error while cleaning up user answers:', cleanupError);
            // Continue with the response even if cleanup fails
          }
        }
        
        // Also try to clean up any answer records associated with this interview
        try {
          await deleteRecordsAfterFeedback("UserAnswer", "mockIdRef", interviewId);
          console.log(`Successfully deleted answers for interview: ${interviewId}`);
        } catch (cleanupError) {
          console.error('Error while cleaning up interview answers:', cleanupError);
          // Continue with the response even if cleanup fails
        }
        
        // Return the single comprehensive feedback
        return NextResponse.json({ feedbackResults });
        
      } catch (error) {
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        console.error(`API key ${currentKey.substring(0, 10)}... failed:`, error.message);
        lastError = error;
      }
    }
    
    // Create a simple fallback result with default values
    feedbackResults = [{
      mockIdRef: interviewId,
      questionCount: answers.length,
      communicationSkills: 50,
      technicalKnowledge: 50,
      problemSolving: 50,
      culturalRoleFit: 50,
      feedback: "We couldn't generate detailed feedback for your interview. Please try again later or contact support if the issue persists.",
      rating: 50,
      createdAt: new Date().toISOString(),
      generationFailed: true
    }];
    
    // Despite the failure in generating good feedback, try to clean up user answers
    if (userId) {
      try {
        await deleteUserAnswersAfterFeedback(userId);
        console.log(`Successfully deleted user answers for userId: ${userId}`);
      } catch (cleanupError) {
        console.error('Error while cleaning up user answers:', cleanupError);
      }
    }
    
    // Return the fallback feedback
    return NextResponse.json({ feedbackResults });
    
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: "Failed to generate bulk interview feedback", details: error.message },
      { status: 500 }
    );
  }
}
