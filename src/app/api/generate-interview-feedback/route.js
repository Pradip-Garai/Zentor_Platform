import { OpenAI } from "openai";
import { NextResponse } from "next/server";
import { groqApiKeyManager } from "@/lib/utils";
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
      console.error(
        `  ${key}: ${typeof value === "object" ? JSON.stringify(value) : value}`
      );
    }
  }
  console.error("------- END ERROR INFO -------");
};

const cleanJSONString = (text) => {
  try {
    let startIdx = text.indexOf("{");
    let endIdx = text.lastIndexOf("}");
    if (startIdx >= 0 && endIdx > startIdx) {
      let jsonText = text.substring(startIdx, endIdx + 1);
      jsonText = jsonText
        .replace(/[\u2018\u2019\u201C\u201D]/g, '"')
        .replace(/\n/g, " ")
        .replace(/\s+/g, " ")
        .replace(/,\s*([\]}])/g, "$1")
        .trim();
      const parsed = JSON.parse(jsonText);
      return JSON.stringify(parsed);
    } else {
      throw new Error("Could not extract complete JSON object");
    }
  } catch (e) {
    console.error("JSON Cleanup Error:", e);
    throw e;
  }
};

export async function POST(request) {
  try {
    const { question, answer, expectedAnswer, userInfo, userId } =
      await request.json();
    if (!question || !answer || !expectedAnswer) {
      return NextResponse.json(
        { error: "Missing question, answer, or expectedAnswer" },
        { status: 400 }
      );
    }
    console.log("Generating feedback for:", {
      question: question.substring(0, 50) + "...",
    });
    const apiKeys = groqApiKeyManager.getAllKeys();
    if (apiKeys.length === 0) {
      return NextResponse.json(
        { error: "No Groq API keys configured" },
        { status: 500 }
      );
    }
    let lastError = null;
    for (let attempt = 0; attempt < apiKeys.length; attempt++) {
      const currentKey = groqApiKeyManager.getNextKey();
      console.log(
        `Trying Groq API key ${currentKey.substring(
          0,
          10
        )}... for interview feedback`
      );
      try {
        const openai = new OpenAI({
          apiKey: currentKey,
          baseURL: "https://api.groq.com/openai/v1",
        });
        const userContext = userInfo
          ? `\nContext: The candidate is interviewing for a ${userInfo.position} position with ${userInfo.experience} years of experience. Tech stack: ${userInfo.techStack}.`
          : "";
        const prompt = `You are a senior technical interviewer tasked with critically evaluating a candidate's answer. You MUST give a score of 0-5 for ANY unprofessional, incorrect, or meaningless answers. ${userContext}

Question: ${question}

Expected answer: ${expectedAnswer}

Candidate's answer: ${answer}

AUTOMATIC ZERO SCORE TRIGGERS - ANY of these MUST result in scores of 0-5:
1. "I don't know" or similar non-answers
2. Telling interviewer to "learn it yourself" or similar dismissive responses
3. Any rude or unprofessional behavior
4. Completely incorrect technical answers
5. Off-topic or irrelevant answers
6. Blank or meaningless responses (e.g., "hello", "test", etc.)
7. Answers shorter than expected answer length by 80% or more
8. Random or nonsensical text

SCORING RULES:
1. Start at 0 points (not 100)
2. For ANY of these issues:
   - ALL scores must be 0-5, NO EXCEPTIONS
   - Cultural fit must be 0
   - Technical knowledge must be 0
3. For partially incorrect answers:
   - Technical score cannot exceed 30
   - Other scores cannot exceed 40
4. Points are ONLY added for:
   - Correct technical information matching expected answer
   - Clear, professional communication
   - Relevant problem-solving approach
   - Professional attitude

Return ONLY a JSON object with these exact fields:
{
  "communicationSkills": <0-5 for unprofessional/meaningless, max 40 for partial, otherwise based on clarity>,
  "technicalKnowledge": <0-5 for wrong/meaningless, max 30 for partial, otherwise based on accuracy>,
  "problemSolving": <0-5 for no attempt/meaningless, max 40 for partial, otherwise based on approach>,
  "culturalRoleFit": <0 for unprofessional/meaningless, otherwise based on attitude>,
  "feedback": "<detailed feedback explaining:
    1. Why the scores are low
    2. What specific issues were found
    3. What technical errors were made
    4. What a professional answer should look like>"
}

CRITICAL VALIDATION:
- If answer is meaningless/unprofessional/incorrect: ALL scores MUST be 0-5
- If answer is partially wrong: Technical score MAX 30, others MAX 40
- Cultural fit MUST be 0 for meaningless or unprofessional answers
- Scores above 50 ONLY allowed for answers that are both technically correct AND professional`;

        let retryError;
        for (let retry = 0; retry < 3; retry++) {
          try {
            if (retry > 0) {
              await delay(Math.pow(2, retry) * 1000);
            }
            const result = await openai.chat.completions.create({
              model: "llama3-70b-8192",
              messages: [
                { role: "system", content: "You are a helpful assistant." },
                { role: "user", content: prompt },
              ],
              temperature: 0.4,
              max_tokens: 2048,
            });
            const text = result.choices[0]?.message?.content || "";
            console.log("Raw response start:", text.substring(0, 100));
            const cleanedJson = cleanJSONString(text);
            const feedbackData = JSON.parse(cleanedJson);

            // Enhanced validation to enforce scoring rules
            const isUnprofessionalOrMeaningless =
              // Check for meaningless answers
              answer.length < 10 ||
              answer.trim().split(" ").length < 3 ||
              answer.toLowerCase().includes("hello") ||
              answer.toLowerCase().includes("test") ||
              // Check for unprofessional behavior
              answer.toLowerCase().includes("i don't know") ||
              answer.toLowerCase().includes("learn it yourself") ||
              answer.toLowerCase().includes("why should i") ||
              answer.toLowerCase().includes("figure it out") ||
              answer.trim() === "" ||
              // Check feedback for negative indicators
              feedbackData.feedback.toLowerCase().includes("unprofessional") ||
              feedbackData.feedback.toLowerCase().includes("irrelevant") ||
              feedbackData.feedback.toLowerCase().includes("meaningless") ||
              feedbackData.feedback
                .toLowerCase()
                .includes("does not address") ||
              feedbackData.feedback.toLowerCase().includes("rude");

            const isTechnicallyWrong =
              feedbackData.feedback.toLowerCase().includes("incorrect") ||
              feedbackData.feedback.toLowerCase().includes("wrong") ||
              feedbackData.feedback.toLowerCase().includes("error") ||
              feedbackData.feedback
                .toLowerCase()
                .includes("does not explain") ||
              feedbackData.feedback.toLowerCase().includes("fails to") ||
              feedbackData.technicalKnowledge > 30;

            // Calculate answer quality metrics
            const answerLength = answer.trim().length;
            const expectedLength = expectedAnswer.trim().length;
            const isAnswerTooShort = answerLength < expectedLength * 0.2; // 80% shorter than expected

            // Force scores based on answer quality
            if (isUnprofessionalOrMeaningless || isAnswerTooShort) {
              feedbackData.communicationSkills = Math.min(
                5,
                feedbackData.communicationSkills
              );
              feedbackData.technicalKnowledge = 0;
              feedbackData.problemSolving = Math.min(
                5,
                feedbackData.problemSolving
              );
              feedbackData.culturalRoleFit = 0;
            } else if (isTechnicallyWrong) {
              feedbackData.technicalKnowledge = Math.min(
                5,
                feedbackData.technicalKnowledge
              );
              feedbackData.communicationSkills = Math.min(
                40,
                feedbackData.communicationSkills
              );
              feedbackData.problemSolving = Math.min(
                40,
                feedbackData.problemSolving
              );
              feedbackData.culturalRoleFit = Math.min(
                40,
                feedbackData.culturalRoleFit
              );
            }

            // Ensure no score is above 50 unless answer is both correct and professional
            if (
              !feedbackData.feedback.toLowerCase().includes("correct") ||
              isUnprofessionalOrMeaningless
            ) {
              feedbackData.communicationSkills = Math.min(
                40,
                feedbackData.communicationSkills
              );
              feedbackData.technicalKnowledge = Math.min(
                30,
                feedbackData.technicalKnowledge
              );
              feedbackData.problemSolving = Math.min(
                40,
                feedbackData.problemSolving
              );
              feedbackData.culturalRoleFit = Math.min(
                40,
                feedbackData.culturalRoleFit
              );
            }

            const requiredFields = [
              "communicationSkills",
              "technicalKnowledge",
              "problemSolving",
              "culturalRoleFit",
              "feedback",
            ];
            const missingFields = requiredFields.filter(
              (field) =>
                !Object.prototype.hasOwnProperty.call(feedbackData, field) ||
                (typeof feedbackData[field] === "number" &&
                  (feedbackData[field] < 0 || feedbackData[field] > 100))
            );
            if (missingFields.length > 0) {
              throw new Error(
                `Missing or invalid fields: ${missingFields.join(", ")}`
              );
            }

            // Calculate average score
            const scores = [
              feedbackData.communicationSkills,
              feedbackData.technicalKnowledge,
              feedbackData.problemSolving,
              feedbackData.culturalRoleFit,
            ];
            const averageScore =
              scores.reduce((sum, score) => sum + score, 0) / scores.length;
            feedbackData.rating = Math.round(averageScore);

            // Final validation to ensure meaningless answers get very low scores
            if (isUnprofessionalOrMeaningless || isAnswerTooShort) {
              feedbackData.rating = Math.min(5, feedbackData.rating);
              // Force all scores to be consistent with the low rating
              feedbackData.communicationSkills = Math.min(
                5,
                feedbackData.communicationSkills
              );
              feedbackData.technicalKnowledge = 0;
              feedbackData.problemSolving = Math.min(
                5,
                feedbackData.problemSolving
              );
              feedbackData.culturalRoleFit = 0;
            }

            if (userId) {
              try {
                await deleteUserAnswersAfterFeedback(userId);
                console.log(
                  `Successfully deleted user answers for userId: ${userId}`
                );
              } catch (cleanupError) {
                console.error(
                  "Error while cleaning up user answers:",
                  cleanupError
                );
              }
            }
            return NextResponse.json({ feedback: feedbackData });
          } catch (error) {
            logErrorDetails(`Groq Retry ${retry + 1}`, error, {
              keyLength: currentKey.length,
              retry: retry + 1,
            });
            retryError = error;
          }
        }
        groqApiKeyManager.markKeyAsFailed(currentKey);
        console.log(
          `Marking Groq API key ${currentKey.substring(
            0,
            10
          )}... as failed after 3 retries`
        );
        lastError =
          retryError ||
          new Error(
            "Failed to generate feedback with this key after multiple attempts"
          );
      } catch (error) {
        groqApiKeyManager.markKeyAsFailed(currentKey);
        console.error(
          `Groq API key ${currentKey.substring(0, 10)}... failed:`,
          error.message
        );
        lastError = error;
      }
    }
    return NextResponse.json(
      {
        error:
          "Failed to generate interview feedback after trying all API keys",
        details:
          process.env.NODE_ENV === "development"
            ? lastError?.message
            : undefined,
      },
      { status: 500 }
    );
  } catch (error) {
    console.error("Unexpected error:", error);
    return NextResponse.json(
      {
        error: "Failed to generate interview feedback",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
