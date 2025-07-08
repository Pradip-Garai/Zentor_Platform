// src/app/api/generate-quiz/route.js

import { NextResponse } from "next/server";
import { OpenAI } from "openai";
import { assessmentCategories } from "../../../data/assessment";
import { slugify } from "../../../lib/slugify";
import { groqApiKeyManager } from "@/lib/utils";

// Helper function to introduce delay between API calls
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// New detailed logging function for better debugging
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

export async function POST(request) {
  try {
    const { assessmentId, categoryId, subcategoryId, syllabusTopicId } =
      await request.json();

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

    // Use only Groq API
    const result = await tryGroqAPI(syllabusTopic, syllabusContent);
    if (result.success) {
      return NextResponse.json({
        questions: result.data,
        meta: {
          assessmentId,
          categoryId,
          subcategoryId,
          syllabusTopicId,
          syllabusTopic,
        },
      });
    }

    // Groq API failed
    return NextResponse.json(
      {
        error: "Failed to generate quiz after trying all API keys",
        message:
          "Our service is currently experiencing high demand. Please try again in a few minutes.",
        details:
          process.env.NODE_ENV === "development"
            ? result.error?.message
            : undefined,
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
  console.log("Parsing generated questions...");

  // Log a sample of the input text for debugging
  console.log("First 200 chars of input:", text.substring(0, 200));

  // Remove the introductory text that often appears at the beginning
  let cleanedText = text;
  const introductoryLines = [
    "Here are the 20 multiple-choice questions",
    "Here are 20 multiple-choice questions",
    "Here's a set of 20 multiple-choice questions",
    "Below are 20 multiple-choice questions",
  ];

  // Remove any introductory text
  for (const intro of introductoryLines) {
    if (cleanedText.includes(intro)) {
      const introEndIndex =
        cleanedText.indexOf(intro) +
        cleanedText.substring(cleanedText.indexOf(intro)).indexOf("\n\n");
      if (introEndIndex > 0) {
        cleanedText = cleanedText.substring(introEndIndex).trim();
      }
    }
  }

  // Normalize the text to handle different formats
  const normalizedText = cleanedText
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n") // Preserve double newlines but collapse triples
    .replace(/Q(\d+)[:\-]/g, "Q$1.") // Normalize Q1: or Q1- to Q1.
    .replace(/([A-D])[:\)]/g, "$1)") // Normalize A: or A) to A)
    .replace(/([A-D])\.\s/g, "$1) "); // Normalize A. to A)

  // If we have numbered questions (1., 2., etc.), convert to our standard format
  let processedText = normalizedText;
  if (normalizedText.match(/^\d+\.\s/m)) {
    processedText = normalizedText.replace(/^(\d+)\.\s/gm, "Q$1. ");
  }

  // Use a simple method to extract questions and options
  const questions = [];

  // Split by double newlines or "Q" followed by a number and a dot
  const questionBlocks = processedText.split(/\n\s*\n|\n(?=Q?\d+\.)/);

  console.log(`Found ${questionBlocks.length} potential question blocks`);

  for (let i = 0; i < questionBlocks.length; i++) {
    let block = questionBlocks[i].trim();

    // Skip empty blocks or introductory text
    if (
      !block ||
      block.length < 10 ||
      block.toLowerCase().includes("here are") ||
      block.toLowerCase().includes("multiple choice")
    ) {
      continue;
    }

    // Split the block into lines
    const lines = block
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line);

    // Need at least 5 lines (question + 4 options)
    if (lines.length < 5) {
      console.log(`Skipping block #${i}: Not enough lines (${lines.length})`);
      continue;
    }

    // First line should be the question
    let questionText = lines[0].replace(/^Q?\d+[\.)]\s*/, "");
    const options = [];
    let correctAnswer = null;

    // Extract options (should be A, B, C, D)
    for (let j = 1; j < lines.length; j++) {
      const line = lines[j];
      const optionMatch = line.match(/^([A-D])[\):\.]\s*(.*)/);

      if (optionMatch) {
        const optionLetter = optionMatch[1];
        let optionText = optionMatch[2].trim();

        // Check if this option is marked as correct (with *)
        if (optionText.includes("*")) {
          correctAnswer = optionLetter;
          optionText = optionText.replace(/\*/g, "").trim();
        }

        options.push(`${optionLetter}) ${optionText}`);
      }
    }

    // A valid question must have exactly 4 options and a marked correct answer
    if (options.length === 4) {
      // If no correct answer was marked with *, look for other indications
      if (!correctAnswer) {
        // Check for "Correct answer: X" or "Answer: X" in the question block
        const answerMatch =
          block.match(/correct\s+answer\s*:\s*([A-D])/i) ||
          block.match(/answer\s*:\s*([A-D])/i);
        if (answerMatch) {
          correctAnswer = answerMatch[1];
        }
      }

      // As a last resort, assume the first option is correct
      if (!correctAnswer && process.env.NODE_ENV === "development") {
        console.log(
          "Warning: No correct answer marked for question, defaulting to A"
        );
        correctAnswer = "A";
      }

      if (correctAnswer) {
        questions.push({
          id: `q${questions.length + 1}`,
          text: questionText.trim(),
          options: options,
          correctAnswer: correctAnswer,
        });
      } else {
        console.log(`Skipping question: No correct answer marked`);
      }
    } else {
      console.log(
        `Skipping block #${i}: Expected 4 options, found ${options.length}`
      );
    }
  }

  // Log the results
  console.log(`Successfully parsed ${questions.length} questions`);

  // Save the first 20 questions, or all if fewer than 20
  return questions.slice(0, 20);
}

// Function to try generating content with Groq API
async function tryGroqAPI(syllabusTopic, syllabusContent) {
  // Get all available API keys
  const apiKeys = groqApiKeyManager.getAllKeys();
  if (apiKeys.length === 0) {
    return { success: false, error: new Error("No Groq API keys configured") };
  }

  // Try API keys until one succeeds or all fail
  let lastError = null;
  for (let attempt = 0; attempt < apiKeys.length; attempt++) {
    // Get the next API key to try
    const currentKey = groqApiKeyManager.getNextKey();
    console.log(
      `Trying Groq API key ${currentKey.substring(
        0,
        10
      )}... for quiz generation`
    );

    try {
      // Initialize OpenAI with the Groq API key
      const openai = new OpenAI({
        apiKey: currentKey,
        baseURL: "https://api.groq.com/openai/v1",
      });

      // Create the prompt for quiz generation
      const prompt = createQuizPrompt(syllabusTopic, syllabusContent);
      let retryError;

      for (let retry = 0; retry < 3; retry++) {
        try {
          console.log(
            `Attempt ${attempt + 1}, Retry ${
              retry + 1
            } for topic: ${syllabusTopic}`
          );

          // Add a delay between retries to avoid rate limiting
          if (retry > 0) {
            await delay(2000);
          }

          const response = await openai.chat.completions.create({
            model: "llama3-70b-8192",
            messages: [
              {
                role: "system",
                content:
                  "You are an expert quiz creator for technical assessments.",
              },
              { role: "user", content: prompt },
            ],
            temperature: 0.7,
            max_tokens: 4000,
          });

          const generatedText = response.choices[0]?.message?.content || "";

          // Log a small sample of the response for debugging
          console.log(
            "Response sample (first 100 chars):",
            generatedText.substring(0, 100) +
              (generatedText.length > 100 ? "..." : "")
          );

          const generatedQuestions = parseGeneratedQuestions(generatedText);

          console.log(
            `Generated ${generatedQuestions.length} questions on attempt ${
              retry + 1
            } with Groq`
          );

          // Check if we got exactly 20 valid questions
          if (generatedQuestions.length === 20) {
            return { success: true, data: generatedQuestions };
          }

          // If we got at least 15 questions, consider it a success
          if (generatedQuestions.length >= 15) {
            console.log(
              `Got ${generatedQuestions.length} valid questions, which is close enough to 20.`
            );
            return { success: true, data: generatedQuestions };
          }

          // If not enough questions and we have retries left, continue the loop
          if (retry < 2) {
            console.log(
              `Retrying question generation with Groq, got ${generatedQuestions.length} instead of 20`
            );
            continue;
          }

          retryError = new Error(
            `Failed to generate exactly 20 questions after ${
              retry + 1
            } attempts with this key`
          );
        } catch (error) {
          console.error(`Error on retry ${retry + 1}:`, error.message);
          retryError = error;

          // Wait longer between retries if we encounter errors
          await delay(3000);

          // Determine if we should retry based on the error type
          if (
            error.message.includes("rate_limit") ||
            error.message.includes("timeout") ||
            error.message.includes("capacity")
          ) {
            console.log(
              "Rate limit or capacity error, adding extra delay before retry"
            );
            await delay(5000);
          } else {
            // For other errors, don't keep retrying with this key
            break;
          }
        }
      }

      // If all retries failed with this API key, mark it as failed and try next key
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
          "Failed to generate content with this key after multiple attempts"
        );
    } catch (error) {
      // Mark the current key as failed
      groqApiKeyManager.markKeyAsFailed(currentKey);
      console.error(
        `Groq API key ${currentKey.substring(0, 10)}... failed:`,
        error.message
      );
      lastError = error;
    }
  }

  // All Groq API keys failed
  logErrorDetails("All Groq API keys failed", lastError, { syllabusTopic });
  return { success: false, error: lastError };
}

// Function to create the quiz generation prompt
function createQuizPrompt(syllabusTopic, syllabusContent) {
  return `
    Generate EXACTLY 20 multiple-choice questions about "${syllabusTopic}" from the broader topic of 
    "${syllabusContent.name}" in computer science/aptitude testing. 
    
    REQUIREMENTS (Follow these exactly):
    
    1. EXACTLY 20 questions, numbered from 1 to 20
    2. Each question MUST have EXACTLY 4 options labeled A, B, C, and D
    3. Mark the correct answer with an asterisk (*) at the end of the option
    4. Do NOT include explanations for the answers
    5. Start each question with the question number followed by a period (e.g., "1." or "Q1.")
    6. Start each option with the option letter followed by a parenthesis (e.g., "A)")
    
    FORMAT YOUR RESPONSE EXACTLY LIKE THIS EXAMPLE:
    
    Q1. What is the time complexity of binary search?
    A) O(n)
    B) O(log n) *
    C) O(n log n)
    D) O(n²)
    
    Q2. Which data structure follows the Last In First Out (LIFO) principle?
    A) Queue
    B) Linked List
    C) Stack *
    D) Array
    
    Topic: ${syllabusTopic}
    Focus on practical applications and real-world scenarios when possible.
  `;
}
