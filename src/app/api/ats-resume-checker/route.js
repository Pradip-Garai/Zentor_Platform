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

    // Build analysis text similar to Gemini output so the existing frontend parser continues to work
    const analysisText = `Match Percentage: ${matchPercent}%\n\nMissing Keywords:\n${
      missing.join(", ") || "None"
    }\n\nFinal Thoughts:\n$${
      matchPercent >= 70
        ? "Strong alignment with the job requirements."
        : "Your resume covers some relevant points but could be improved by adding the missing keywords and further tailoring your experience to the role."
    }\n\nRecommendations:\n- Highlight projects or achievements that demonstrate the missing keywords.\n- Quantify your impact where possible.\n- Ensure formatting is clean and ATS-friendly.`;

    const responsePayload = {
      candidates: [
        {
          content: {
            parts: [
              {
                text: analysisText,
              },
            ],
          },
        },
      ],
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
