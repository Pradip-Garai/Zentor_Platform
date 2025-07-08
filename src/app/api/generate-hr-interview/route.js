import { OpenAI } from "openai";
import { NextResponse } from "next/server";
import { groqApiKeyManager } from "@/lib/utils";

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
    let startIdx = text.indexOf('{');
    let endIdx = text.lastIndexOf('}');
    if (startIdx < 0 || endIdx < 0 || endIdx <= startIdx) {
      throw new Error("Could not extract complete JSON object");
    }
    let jsonText = text.substring(startIdx, endIdx + 1);
    jsonText = jsonText
      .replace(/[\u2018\u2019\u201C\u201D]/g, '"')
      .replace(/\n/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/,\s*([\]}])/g, '$1')
      .trim();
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
    const { jobPosition, jobDescription, jobExperience, numQuestions } = requestBody;
    if (!jobPosition || !jobDescription || !jobExperience) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    console.log("Request body received:", JSON.stringify(requestBody, null, 2));
    const parsedNum = numQuestions !== undefined && numQuestions !== null ? parseInt(numQuestions, 10) : NaN;
    const nQuestions = !isNaN(parsedNum) && parsedNum > 0 ? parsedNum : 5;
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
      console.log(`Trying Groq API key ${currentKey.substring(0, 10)}... for HR interview generation`);
      try {
        const openai = new OpenAI({
          apiKey: currentKey,
          baseURL: "https://api.groq.com/openai/v1"
        });
        const prompt = `You are an HR interviewer conducting an HR round interview for a ${jobPosition} position. Create ${nQuestions} HR round interview questions based on the following job description and experience level:\n\nJob Description: ${jobDescription}\n\nRequired Experience: ${jobExperience}\n\nRespond ONLY with a valid JSON object in this format. Do not include any explanation, commentary, or text before or after the JSON. If you cannot comply, respond with a valid JSON error object: {\"error\":\"Invalid input\"}.\n{\n  \"interviewQuestions\": [\n    {\n      \"question\": \"question text\",\n      \"expectedAnswer\": \"brief expected answer or key points\"\n    }\n  ]\n}`;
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
                { role: "user", content: prompt }
              ],
              temperature: 0.7,
              max_tokens: 2048
            });
            const text = result.choices[0]?.message?.content || "";
            console.log('Raw response start:', text.substring(0, 100));
            let cleanedJson, parsedData;
            try {
              cleanedJson = cleanJSONString(text);
              parsedData = JSON.parse(cleanedJson);
            } catch (jsonError) {
              logErrorDetails('JSON Parse', jsonError, { rawText: text.substring(0, 200) });
              return NextResponse.json({ error: "The AI response could not be parsed as valid JSON. Please try again or contact support." }, { status: 500 });
            }
            if (!parsedData.interviewQuestions || !Array.isArray(parsedData.interviewQuestions)) {
              return NextResponse.json({ error: 'Response does not contain an interviewQuestions array' }, { status: 500 });
            }
            if (parsedData.interviewQuestions.length === 0) {
              return NextResponse.json({ error: 'No interview questions were generated' }, { status: 500 });
            }
            return NextResponse.json(parsedData);
          } catch (error) {
            logErrorDetails(`Retry ${retry + 1}`, error, {
              jobPosition,
              jobExperience,
              numQuestions: nQuestions,
              keyLength: currentKey.length,
              retry: retry + 1
            });
            retryError = error;
          }
        }
        groqApiKeyManager.markKeyAsFailed(currentKey);
        console.log(`Marking Groq API key ${currentKey.substring(0, 10)}... as failed after 3 retries`);
        lastError = retryError || new Error("Failed to generate content with this key after multiple attempts");
      } catch (error) {
        groqApiKeyManager.markKeyAsFailed(currentKey);
        console.error(`Groq API key ${currentKey.substring(0, 10)}... failed:`, error.message);
        lastError = error;
      }
    }
    return NextResponse.json(
      {
        error: "Failed to generate HR interview questions after trying all API keys",
        details: process.env.NODE_ENV === 'development' ? lastError?.message : undefined,
      },
      { status: 500 }
    );
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: "Failed to generate HR interview questions", details: error.message },
      { status: 500 }
    );
  }
}
