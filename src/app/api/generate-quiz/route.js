// src/app/api/generate-quiz/route.js

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { assessmentCategories } from "../../../data/assessment";
import { slugify } from "../../../lib/slugify";

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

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

    // Get the generative model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Generate prompt for the AI
    const prompt = `
      Generate 20 multiple-choice questions about "${syllabusTopic}" from the broader topic of 
      "${syllabusContent.name}" in computer science/aptitude testing. Follow these guidelines:
      
      1. Questions should be clear and concise
      2. Provide 4 options for each question
      3. Mark the correct answer with an asterisk (*)
      4. Questions should range from basic to advanced
      5. Format each question like this:
         Q1. [Question text]
         A) [Option 1]
         B) [Option 2]
         C) [Option 3] *
         D) [Option 4]
      
      Focus specifically on: ${syllabusTopic}
    `;

    // Generate content
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the generated questions
    const generatedQuestions = parseGeneratedQuestions(text);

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

    questions.push({
      id: `q${questions.length + 1}`,
      text: questionText,
      options: options,
      correctAnswer: correctAnswer,
    });
  }

  return questions;
}
