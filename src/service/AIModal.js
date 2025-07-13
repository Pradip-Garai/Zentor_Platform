/**
 * Server-side API call for AI content generation
 * Uses a secure API route to prevent exposing API keys on the client
 */

class AIChat {
  async sendMessage(prompt) { 
    try {
      const response = await fetch("/api/generate-ai-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }), 
      }); 

      // Check for non-JSON responses
      const contentType = response.headers.get("Content-Type");
      if (contentType && !contentType.includes("application/json")) {
        console.error("Received non-JSON response:", await response.text());
        throw new Error("Received non-JSON response from server");
      }

      if (!response.ok) {
        try {
          const errorData = await response.json();
          console.error("AI API error response:", errorData);
          throw new Error(errorData.error || "Failed to generate AI content");
        } catch (parseError) {
          console.error("Failed to parse error response:", parseError);
          throw new Error(
            `Server error: ${response.status} ${response.statusText}`
          );
        }
      }

      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        console.error("Failed to parse JSON response:", parseError);
        throw new Error("Invalid response format from AI service");
      }

      if (!data.response) {
        console.error("Missing response field in data:", data);
        throw new Error("Invalid response structure from AI service");
      }

      return {
        response: {
          text: () => data.response,
        },
      };
    } catch (error) {
      console.error("AI service error:", error);
      throw error;
    }
  }
}

export const AIChatSession = new AIChat();
