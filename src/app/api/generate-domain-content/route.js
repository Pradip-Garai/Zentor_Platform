import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

export async function POST(request) {
  try {
    const { domainId, contentType } = await request.json();
      if (!process.env.GOOGLE_API_KEY) {
      throw new Error("Google API key not configured");
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-001" });

    let prompt = "";
    switch (contentType) {
      case "roadmap":
        prompt = `Create a detailed learning roadmap for ${domainId} with 5-7 main topics and their subtopics. 
                 Format as JSON array with 'topic' and 'subtopics' keys. Keep it concise and practical.`;
        break;
      case "resources":
        prompt = `Suggest top 5 learning resources (courses, books, websites) for ${domainId}. 
                 Format as JSON array with 'title', 'type', and 'link' keys.`;
        break;      case "projects":
        prompt = `Suggest 5 practical projects for ${domainId}, from beginner to advanced. Return response in the following JSON format:
        [
          {
            "title": "Project Name",
            "difficulty": "Beginner/Intermediate/Advanced",
            "description": "Project description"
          }
        ]
        Make sure to include exactly these fields and format. Do not include any additional text or explanation outside the JSON array.`;
        break;      case "interview":
        prompt = `Generate 10 common interview questions for ${domainId} with answers. Return ONLY a JSON array in this exact format:
        [
          {
            "question": "Question text here",
            "answer": "Detailed answer here"
          }
        ]
        Make the response a valid JSON array. Do not include any other text or explanations.`;
        break;      case "about":
        prompt = `Provide comprehensive information about ${domainId} including current trends and industry adoption. Return ONLY a JSON object in this exact format:
        {
          "overview": "Brief overview of the domain a middium length paragraph",
          "currentTrends": [
            {
              "trend": "Name of the trend",
              "description": "Detailed description of the trend",
              "impact": "Industry impact and adoption"
            }
          ],
          "keyFeatures": [
            {
              "feature": "Key feature or aspect",
              "description": "Description of the     feature"
            }
          ],
          "industryAdoption": "Current state of industry adoption",
          "futureOutlook": "Future prospects and potential developments"
        }
        Make the response a valid JSON object. Do not include any other text or explanations.`;
        break;
      default:
        return NextResponse.json({ error: "Invalid content type" }, { status: 400 });
    }    try {
      const result = await model.generateContent(prompt);
      
      if (!result || !result.response) {
        throw new Error("No response from Gemini API");
      }

      const text = result.response.text();
      console.log(`Raw response for ${contentType}:`, text);
      
      if (!text) {
        throw new Error("Empty response from Gemini API");
      }

      let formattedText = text.trim();
      
      if (!formattedText.startsWith('{') && !formattedText.startsWith('[')) {
        const jsonMatch = formattedText.match(/[{\[][\s\S]*[}\]]/);
        if (jsonMatch) {
          formattedText = jsonMatch[0];
        } else {
          throw new Error("Could not find valid JSON in response");
        }
      }

      try {
        const content = JSON.parse(formattedText);
        console.log(`Parsed content for ${contentType}:`, content);
        return NextResponse.json({ content });
      } catch (parseError) {
        console.error(`JSON parse error for ${contentType}:`, parseError);
        console.error("Text that failed to parse:", formattedText);
        throw new Error(`Failed to parse JSON: ${parseError.message}`);
      }
    } catch (error) {
      console.error(`Error handling ${contentType} for ${domainId}:`, error);
      return NextResponse.json({
        error: "Failed to generate content",
        message: error.message,
        type: contentType
      }, { status: 500 });
    }
  } catch (error) {
    console.error("Error generating content:", error);
    return NextResponse.json({
      error: "Failed to generate content",
      message: error.message || "Unknown error occurred",
      type: contentType
    }, { status: 500 });
  }
}
