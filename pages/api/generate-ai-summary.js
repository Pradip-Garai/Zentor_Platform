import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Get a rotating API key from the available GEMINI_API_KEY_xx environment variables
 * This helps distribute requests across multiple API keys to avoid rate limiting
 */
function getRotatingApiKey() {
  // Total number of API keys we have (1-50)
  const MAX_KEYS = 50;

  // Get current date to create a simple rotation based on day of month
  const now = new Date();
  const dayOfMonth = now.getDate();
  const hourOfDay = now.getHours();

  // Rotate through keys based on day and hour
  // This will pick a different starting key each hour
  let startIndex =
    (((dayOfMonth % MAX_KEYS) + (hourOfDay % MAX_KEYS)) % MAX_KEYS) + 1;

  // Try up to 10 different keys if needed
  for (let attempt = 0; attempt < 10; attempt++) {
    const keyIndex = ((startIndex + attempt - 1) % MAX_KEYS) + 1; // Calculate index (1-50)
    const keyName = `GEMINI_API_KEY_${keyIndex}`;
    const apiKey = process.env[keyName];

    if (apiKey) {
      console.log(`Using API key: ${keyName}`);
      return apiKey;
    }
  }

  // Fallback to legacy key if available
  if (process.env.GOOGLE_API_KEY) {
    console.log("Using legacy GOOGLE_API_KEY");
    return process.env.GOOGLE_API_KEY;
  }

  return null;
}

export default async function handler(req, res) {
  // Set proper CORS headers to avoid browser issues
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle preflight requests
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    // Use a key rotation mechanism to cycle through available API keys
    const apiKey = getRotatingApiKey();

    if (!apiKey) {
      console.error("No valid API key found in environment variables");
      return res
        .status(500)
        .json({
          error: "AI service configuration error - No valid API keys found",
        });
    }

    try {
      const genAI = new GoogleGenerativeAI(apiKey);

      const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
      });

      const generationConfig = {
        temperature: 1,
        topP: 0.95,
        topK: 64,
        maxOutputTokens: 8192,
        responseMimeType: "application/json",
      };

      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig,
      });

      const response = result.response.text();

      return res.status(200).json({ response });
    } catch (aiError) {
      console.error("Google AI API error:", aiError);

      // Try with a different API key as fallback
      const fallbackKey = process.env.GOOGLE_API_KEY;

      if (fallbackKey) {
        try {
          console.log("Trying with fallback API key");
          const fallbackGenAI = new GoogleGenerativeAI(fallbackKey);

          const fallbackModel = fallbackGenAI.getGenerativeModel({
            model: "gemini-1.5-flash",
          });

          const generationConfig = {
            temperature: 1,
            topP: 0.95,
            topK: 64,
            maxOutputTokens: 8192,
            responseMimeType: "application/json",
          };

          const fallbackResult = await fallbackModel.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig,
          });

          const fallbackResponse = fallbackResult.response.text();

          return res.status(200).json({ response: fallbackResponse });
        } catch (fallbackError) {
          console.error("Fallback API key also failed:", fallbackError);
          throw fallbackError; // Let the outer catch handle it
        }
      } else {
        throw aiError; // Re-throw for outer catch
      }
    }
  } catch (error) {
    console.error("AI generation error:", error);
    return res.status(500).json({
      error: "Failed to generate content from AI",
      details: error.message || "Unknown error",
    });
  }
}
