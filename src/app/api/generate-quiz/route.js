// src/app/api/generate-quiz/route.js

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { assessmentCategories } from "../../../data/assessment";
import { slugify } from "../../../lib/slugify";
import { geminiApiKeyManager } from "@/lib/utils";

export async function POST(request) {
  try {
    const { assessmentId, categoryId, subcategoryId, syllabusTopicId } =
      await request.json();

    // Get the syllabus topic from our assessment categories data
    // const assessmentCategories = (await import("@/data/assessment-categories"))
    //   .default;

    // Find the specific syllabus topic
    let syllabusTopic = null;
    let syllabusContent = null;

    outerLoop: for (const assessment of assessmentCategories) {
      if (assessment.id === assessmentId) {
        for (const category of assessment.category) {
          if (category.id === categoryId) {
            for (const subcategory of category.subcategories) {
              if (subcategory.id === subcategoryId) {
                if (Array.isArray(subcategory.syllabus)) {
                  // Find the specific syllabus topic if syllabus is an array
                  syllabusTopic = subcategory.syllabus.find(
                    (topic) => slugify(topic) === syllabusTopicId
                  );
                } else {
                  // If syllabus is a string, use the entire syllabus
                  syllabusTopic = subcategory.syllabus;
                }
                syllabusContent = subcategory;
                break outerLoop;
              }
            }
          }
        }
      }
    }

    if (!syllabusTopic) {
      return NextResponse.json(
        { error: "Syllabus topic not found" },
        { status: 404 }
      );
    }

    // Gemini API key rotation logic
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

        // Try up to 3 times to get exactly 20 questions
        for (let retry = 0; retry < 3; retry++) {
          const prompt = `
            Generate EXACTLY 20 multiple-choice questions about "${syllabusTopic}" from the broader topic of 
            "${syllabusContent.name}" in computer science/aptitude testing. Follow these requirements strictly:
            
            1. You MUST generate EXACTLY 20 questions, numbered Q1 to Q20
            2. Questions should be clear and concise
            3. Each question MUST have EXACTLY 4 options (A, B, C, D)
            4. Mark the correct answer with an asterisk (*)
            5. Questions should range from basic to advanced
            6. Format MUST be exactly like this for all 20 questions:
               Q1. [Question text]
               A) [Option 1]
               B) [Option 2]
               C) [Option 3] *
               D) [Option 4]
               
               Q2. [Next question]
               ...and so on until Q20
            
            Topic: ${syllabusTopic}
            Focus on practical applications and real-world scenarios.
          `;

          const result = await model.generateContent(prompt);
          const response = await result.response;
          const text = response.text();
          const generatedQuestions = parseGeneratedQuestions(text);

          console.log(
            `Generated ${generatedQuestions.length} questions on attempt ${
              retry + 1
            }`
          );

          // Check if we got exactly 20 valid questions
          if (generatedQuestions.length === 20) {
            return NextResponse.json({
              questions: generatedQuestions,
              meta: {
                assessmentId,
                categoryId,
                subcategoryId,
                syllabusTopicId,
                syllabusTopic,
              },
            });
          }

          // If not 20 questions and we have retries left, continue the loop
          if (retry < 2) {
            console.log(
              `Retrying question generation, got ${generatedQuestions.length} instead of 20`
            );
            continue;
          }
        }

        throw new Error(
          "Failed to generate exactly 20 questions after 3 attempts"
        );
      } catch (error) {
        geminiApiKeyManager.markKeyAsFailed(currentKey);
        lastError = error;
        console.error(
          "Error with key:",
          currentKey.substring(0, 10),
          error.message
        );
      }
    }

    // If we get here, all API keys failed
    return NextResponse.json(
      {
        error: "Failed to generate quiz after trying all API keys",
        details: lastError?.message,
      },
      { status: 500 }
    );
  } catch (error) {
    console.error("Error generating quiz:", error);
    return NextResponse.json(
      { error: "Failed to generate quiz", details: error.message },
      { status: 500 }
    );
  }
}

// Helper function to parse the generated questions from the AI response
function parseGeneratedQuestions(text) {
  const questions = [];
  const questionBlocks = text.split(/(Q\d+\.)/).filter((block) => block.trim());

  for (let i = 0; i < questionBlocks.length; i += 2) {
    if (i + 1 >= questionBlocks.length) break;

    const questionNumber = questionBlocks[i].trim();
    const questionContent = questionBlocks[i + 1].trim();

    const questionParts = questionContent
      .split("\n")
      .filter((part) => part.trim());
    if (questionParts.length < 5) continue; // Skip malformed questions

    const questionText = questionParts[0];
    const options = [];
    let correctAnswer = "";

    for (let j = 1; j < questionParts.length; j++) {
      const optionText = questionParts[j].trim();
      if (optionText.includes("*")) {
        correctAnswer = optionText.replace("*", "").trim().charAt(0);
        options.push(optionText.replace("*", "").trim());
      } else {
        options.push(optionText);
      }
    }

    // Only add questions that have a valid correct answer and 4 options
    if (correctAnswer && options.length === 4) {
      questions.push({
        id: `q${questions.length + 1}`,
        text: questionText,
        options: options,
        correctAnswer: correctAnswer,
      });
    }
  }

  return questions;
}
