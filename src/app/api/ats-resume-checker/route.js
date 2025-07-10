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

    // Step 1: Overview
    const overview = `This analysis compares your resume against the provided job description to evaluate keyword alignment, skill coverage, and overall ATS (Applicant Tracking System) compatibility. The goal is to help you optimize your resume for better job matching and interview chances.`;

    // Step 2: Skills & Tools Analysis
    const matchedSkills = matched.length > 0 ? `<b>Matched Keywords:</b> ${matched.join(", ")}` : "No significant keywords matched.";
    const missingSkills = missing.length > 0 ? ` <b>Missing Keywords:</b> ${missing.join(", ")}` : "No major keywords missing.";
    const skillsAnalysis = `• <b>Matched:</b> ${matched.length} / ${jdKeywords.length} keywords\n• <b>Missing:</b> ${missing.length} / ${jdKeywords.length} keywords`;

    // Step 3: Experience & Projects (naive: look for 'project', 'experience', 'intern', etc.)
    const expKeywords = ["project", "experience", "intern", "work", "contribution", "achievement", "impact"];
    const hasProjects = expKeywords.some((kw) => resumeText.toLowerCase().includes(kw));
    let expSection = "";
    if (hasProjects) {
      expSection = `Your resume mentions experience or projects. Make sure to highlight your most relevant projects, quantify your impact, and connect them to the job requirements.`;
    } else {
      expSection = `No clear projects or experience sections detected. Consider adding a dedicated section to showcase your work and achievements.`;
    }

    // Step 4: Formatting & ATS Tips
    const formattingTips = [
      "Use clear section headings (e.g., Skills, Experience, Projects, Education).",
      "Avoid tables, images, or graphics that may confuse ATS scanners.",
      "Use standard fonts and consistent formatting.",
      "Save your resume as PDF or DOCX for best compatibility.",
      "Keep bullet points concise and achievement-focused.",
    ];

    // Step 5: Actionable Recommendations (expanded)
    const recommendations = [
      "Add a dedicated Projects section showing real work with missing or in-demand skills.",
      "Mention version control tools like Git and collaborative platforms if relevant.",
      "Expand technical skills to include missing or backend tech if applicable.",
      "Use the job title keywords (e.g., 'engineer') in your resume to match role titles.",
      "Quantify your impact (e.g., 'Improved performance by 30%').",
      "Tailor your summary/profile section to echo the job description's language.",
      "Review formatting for ATS-friendliness (no tables, simple layout).",
    ];

    // Enhanced summary
    let summary = "";
    if (matchPercent >= 80) {
      summary =
        "Your resume is highly aligned with the job description. You have covered most of the required skills and keywords. To further improve, focus on demonstrating impact and leadership in your projects, and ensure your formatting is ATS-friendly.";
    } else if (matchPercent >= 50) {
      summary =
        "You have covered core technical areas well, especially with relevant skills. However, your resume lacks alignment with some job requirements. Adding the missing tools and role-specific language will boost relevance. Consider expanding your project and experience sections to better match the job description.";
    } else {
      summary =
        "Your resume covers some relevant points but is missing many important keywords and skills from the job description. Consider tailoring your resume more closely to the role, adding missing skills, and improving the structure and formatting for ATS systems.";
    }

    // Job Description Breakdown
    const jdBreakdown = jdKeywords.length > 0 ? jdKeywords.map((kw, i) => `${i + 1}. ${kw}`).join("\n") : "No keywords found in job description.";

    // Resume Section Analysis (very naive, just checks for section keywords)
    function sectionPresent(section) {
      return resumeText.toLowerCase().includes(section);
    }
    const resumeSections = [
      { name: "Skills", present: sectionPresent("skill") },
      { name: "Experience", present: sectionPresent("experience") },
      { name: "Education", present: sectionPresent("education") },
      { name: "Projects", present: sectionPresent("project") },
      { name: "Certifications", present: sectionPresent("certification") },
      { name: "Awards", present: sectionPresent("award") },
      { name: "Summary/Profile", present: sectionPresent("summary") || sectionPresent("profile") },
    ];
    const resumeSectionAnalysis = resumeSections.map(s => `• ${s.name}: ${s.present ? "Present" : "Missing"}`).join("\n");

    // Soft Skills & Language Use
    const softSkillsList = ["communication", "leadership", "teamwork", "problem-solving", "adaptability", "creativity", "time management", "critical thinking", "collaboration", "initiative", "work ethic", "attention to detail", "empathy", "conflict resolution", "organization"];
    const foundSoftSkills = softSkillsList.filter(skill => resumeText.toLowerCase().includes(skill));
    const actionVerbs = ["achieved", "managed", "developed", "led", "designed", "implemented", "improved", "created", "increased", "reduced", "organized", "launched", "built", "solved", "coordinated", "initiated", "delivered", "streamlined", "enhanced", "executed", "collaborated"];
    const foundActionVerbs = actionVerbs.filter(verb => resumeText.toLowerCase().includes(verb));
    const softSkillsAnalysis = `Soft Skills Detected: ${foundSoftSkills.length > 0 ? foundSoftSkills.join(", ") : "None found"}\nAction Verbs Used: ${foundActionVerbs.length > 0 ? foundActionVerbs.join(", ") : "None found"}`;

    // ATS Compatibility Score (naive: penalize for tables, images, graphics, reward for clear sections)
    let atsScore = 100;
    if (resumeText.match(/<table|table\b|\|/i)) atsScore -= 20;
    if (resumeText.match(/<img|image|graphic/i)) atsScore -= 20;
    if (!sectionPresent("skill")) atsScore -= 10;
    if (!sectionPresent("experience")) atsScore -= 10;
    if (!sectionPresent("education")) atsScore -= 10;
    if (!sectionPresent("project")) atsScore -= 10;
    if (atsScore < 0) atsScore = 0;
    const atsCompatibility = `Estimated ATS Compatibility Score: ${atsScore}/100`;

    // Next Steps (personalized checklist)
    const nextSteps = [
      "Review missing keywords and add them where relevant.",
      "Expand your project and experience sections with quantifiable achievements.",
      "Add a summary/profile section if missing, tailored to the job description.",
      "Include more action verbs to strengthen your impact.",
      "Double-check formatting for ATS compatibility.",
      "List certifications and awards if you have them.",
      "Proofread for grammar and clarity.",
      "Update your contact information and LinkedIn/GitHub links.",
    ];

    // Common Mistakes to Avoid
    const commonMistakes = [
      "Using tables or images that confuse ATS scanners.",
      "Leaving out key sections like Skills, Experience, or Education.",
      "Not tailoring your resume to the job description.",
      "Using generic or passive language instead of action verbs.",
      "Submitting resumes with typos or inconsistent formatting.",
      "Listing duties instead of achievements.",
      "Making the resume too long (keep it concise and relevant).",
    ];

    // Industry Trends (static tips)
    const industryTrends = [
      "Employers increasingly use ATS to filter resumes—keyword optimization is crucial.",
      "Soft skills and adaptability are valued alongside technical skills.",
      "Quantifiable achievements (numbers, percentages) stand out to recruiters.",
      "Remote work skills and digital collaboration tools are in demand.",
      "Continuous learning (certifications, online courses) is a plus.",
    ];

    // FAQ (static)
    const faq = [
      {
        q: "What is an ATS?",
        a: "An Applicant Tracking System (ATS) is software used by employers to filter and rank resumes based on keywords and formatting."
      },
      {
        q: "How can I improve my ATS score?",
        a: "Use keywords from the job description, avoid tables/images, use clear section headings, and keep formatting simple."
      },
      {
        q: "Should I include a photo in my resume?",
        a: "No, photos can confuse ATS and are not recommended unless specifically requested."
      },
      {
        q: "How long should my resume be?",
        a: "1-2 pages is ideal for most roles. Focus on relevance and impact."
      },
      {
        q: "What file format is best?",
        a: "PDF or DOCX are safest for ATS compatibility."
      },
    ];

    // Education Analysis (very naive)
    let educationAnalysis = "No education section detected.";
    const degreeMatch = resumeText.match(/(bachelor|master|phd|b\.?tech|m\.?tech|bsc|msc|mba|b\.e\.|m\.e\.|ba|ma|bca|mca)/i);
    const universityMatch = resumeText.match(/university|institute|college|school/i);
    const gradYearMatch = resumeText.match(/(20\d{2}|19\d{2})/);
    if (sectionPresent("education")) {
      educationAnalysis = `Education section found. ${degreeMatch ? `Degree: ${degreeMatch[0]}. ` : ""}${universityMatch ? "Institution mentioned. " : ""}${gradYearMatch ? `Graduation year: ${gradYearMatch[0]}.` : ""}`;
    }

    // Certifications & Awards
    let certsAwardsAnalysis = "No certifications or awards detected.";
    const certs = resumeText.match(/certified|certification|certificate|aws|azure|gcp|oracle|coursera|udemy|edx|scrum|pmp|cfa|cpa|six sigma|google/i);
    const awards = resumeText.match(/award|honor|prize|scholarship|recognition/i);
    if (sectionPresent("certification") || sectionPresent("award")) {
      certsAwardsAnalysis = `Certifications${certs ? ` (e.g., ${certs[0]})` : ""} and/or Awards${awards ? ` (e.g., ${awards[0]})` : ""} section found. Highlight these for extra impact.`;
    }

    // Contact Info
    let contactInfoAnalysis = "Contact information not detected. Add your email, phone, and LinkedIn.";
    const emailPresent = resumeText.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    const phonePresent = resumeText.match(/\b(\+\d{1,3}[- ]?)?\d{10}\b/);
    const linkedinPresent = resumeText.match(/linkedin\.com\//i);
    if (emailPresent || phonePresent || linkedinPresent) {
      contactInfoAnalysis = `Contact info found: ${emailPresent ? "Email. " : ""}${phonePresent ? "Phone. " : ""}${linkedinPresent ? "LinkedIn. " : ""}Ensure these are up to date and professional.`;
    }

    // Resume Length & Word Count
    const wordCount = resumeText.split(/\s+/).length;
    let lengthAnalysis = `Resume length: ${wordCount} words. `;
    if (wordCount < 200) lengthAnalysis += "This is very short; consider adding more detail.";
    else if (wordCount > 1200) lengthAnalysis += "This is quite long; try to keep it concise (1-2 pages).";
    else lengthAnalysis += "Length is within a typical range.";

    // File Type & Size
    let fileType = resumeFile && resumeFile.name ? resumeFile.name.split('.').pop().toUpperCase() : "Unknown";
    let fileSize = resumeFile && resumeFile.size ? `${(resumeFile.size / 1024).toFixed(1)} KB` : "Unknown size";
    let fileAnalysis = `File type: ${fileType}, Size: ${fileSize}. `;
    if (fileType !== "PDF" && fileType !== "DOCX") fileAnalysis += "Consider using PDF or DOCX for best ATS compatibility.";
    if (resumeFile && resumeFile.size > 1024 * 1024) fileAnalysis += "File is very large; try to keep it under 1MB.";

    // Customization Score (keyword density)
    const keywordDensity = jdKeywords.length ? ((matched.length / jdKeywords.length) * 100).toFixed(1) : 0;
    let customizationScore = `Customization Score: ${keywordDensity}% of job keywords present in your resume. `;
    if (keywordDensity > 80) customizationScore += "Excellent tailoring!";
    else if (keywordDensity > 50) customizationScore += "Good, but could be improved.";
    else customizationScore += "Needs significant improvement.";

    // Structured response (ultra verbose)
    const responsePayload = {
      matchScore: matchPercent,
      resumeStrength,
      overview,
      skillsAnalysis,
      matchedKeywords: matched,
      missingKeywords: missing,
      matchedSkills,
      missingSkills,
      experienceSection: expSection,
      formattingTips,
      summary,
      recommendations,
      jdBreakdown,
      resumeSectionAnalysis,
      softSkillsAnalysis,
      atsCompatibility,
      nextSteps,
      commonMistakes,
      industryTrends,
      faq,
      educationAnalysis,
      certsAwardsAnalysis,
      contactInfoAnalysis,
      lengthAnalysis,
      fileAnalysis,
      customizationScore,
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
