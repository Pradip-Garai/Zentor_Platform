import { NextResponse } from "next/server";

// Very small English stop-word list – keeps logic simple without extra deps
const STOP_WORDS = new Set([
  "the",
  "and",
  "a",
  "an",
  "to",
  "of",
  "in",
  "for",
  "with",
  "on",
  "at",
  "by",
  "from",
  "up",
  "about",
  "into",
  "over",
  "after",
  "under",
  "above",
  "below",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "but",
  "if",
  "or",
  "because",
  "as",
  "until",
  "while",
  "this",
  "that",
  "these",
  "those",
  "i",
  "you",
  "he",
  "she",
  "it",
  "we",
  "they",
  "me",
  "him",
  "her",
  "them",
  "my",
  "your",
  "his",
  "its",
  "our",
  "their",
]);

/**
 * Very naive keyword extraction – keeps only words > 2 chars and not stop-words
 */
function extractKeywords(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const resumeFile = formData.get("resume");
    const jobDescription = formData.get("jobDescription")?.toString();

    if (!resumeFile || !jobDescription) {
      return NextResponse.json(
        { error: "Missing resume file or job description" },
        { status: 400 }
      );
    }

    // Attempt to read resume file as text – works for txt/docx saved as text; PDFs may be messy but good enough for keyword intersection.
    const resumeArrayBuffer = await resumeFile.arrayBuffer();
    let resumeText = "";
    try {
      resumeText = new TextDecoder().decode(resumeArrayBuffer);
    } catch {
      resumeText = ""; // fallback
    }

    // Keyword extraction
    const jdKeywords = extractKeywords(jobDescription);
    const resumeKeywords = new Set(extractKeywords(resumeText));

    const matched = jdKeywords.filter((kw) => resumeKeywords.has(kw));
    const missing = jdKeywords.filter((kw) => !resumeKeywords.has(kw));

    const matchPercent = jdKeywords.length
      ? Math.round((matched.length / jdKeywords.length) * 100)
      : 0;

    // Resume Strength
    let resumeStrength = "Weak";
    if (matchPercent >= 80) resumeStrength = "Strong";
    else if (matchPercent >= 50) resumeStrength = "Medium";

    // Summary
    let summary = "";
    if (matchPercent >= 80) {
      summary =
        "Your resume is highly aligned with the job description. You have covered most of the required skills and keywords.";
    } else if (matchPercent >= 50) {
      summary =
        "You have covered core technical areas well, especially with relevant skills. However, your resume lacks alignment with some job requirements. Adding the missing tools and role-specific language will boost relevance.";
    } else {
      summary =
        "Your resume covers some relevant points but is missing many important keywords and skills from the job description. Consider tailoring your resume more closely to the role.";
    }

    // Recommendations
    const recommendations = [
      "Add a dedicated Projects section showing real work with missing or in-demand skills.",
      "Mention version control tools like Git and collaborative platforms if relevant.",
      "Expand technical skills to include missing or backend tech if applicable.",
      "Use the job title keywords (e.g., 'engineer') in your resume to match role titles.",
    ];

    // Structured response
    const responsePayload = {
      matchScore: matchPercent,
      resumeStrength,
      matchedKeywords: matched,
      missingKeywords: missing,
      summary,
      recommendations,
      // For backward compatibility, keep the old Gemini-style blob under 'legacy'
      legacy: {
        candidates: [
          {
            content: {
              parts: [
                {
                  text: `Match Percentage: ${matchPercent}%\n\nMissing Keywords:\n${missing.join(", ") || "None"}\n\nFinal Thoughts:\n$${summary}\n\nRecommendations:\n- ${recommendations.join("\n- ")}`,
                },
              ],
            },
          },
        ],
      },
    };

    return NextResponse.json(responsePayload);
  } catch (error) {
    console.error("Error in ATS resume checker:", error);
    return NextResponse.json(
      { error: "Failed to analyse resume", details: error.message },
      { status: 500 }
    );
  }
}
