import formidable from "formidable";
import fs from "fs";
import mammoth from "mammoth";
import pdfParse from "pdf-parse";

export const config = {
  api: {
    bodyParser: false,
  },
};

async function parseForm(req) {
  return new Promise((resolve, reject) => {
    const form = formidable({ multiples: false });
    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      else resolve({ fields, files });
    });
  });
}

// Helper to get all Gemini API keys from process.env
function getGeminiApiKeys() {
  const keys = [];
  for (let i = 1; i <= 50; i++) {
    const key = process.env[`GEMINI_API_KEY_${i}`];
    if (key) keys.push(key);
  }
  return keys;
}

async function tryGeminiRequest(prompt, keys) {
  let lastError = null;
  for (const apiKey of keys) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        }),
      });
      if (response.ok) {
        return await response.json();
      } else {
        lastError = await response.text();
      }
    } catch (err) {
      lastError = err.message;
    }
  }
  throw new Error("All Gemini API keys failed. Last error: " + lastError);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const { fields, files } = await parseForm(req);
    const jobDescription = fields.jobDescription;
    const file = files.resume;
    if (!file) {
      res.status(400).json({ error: "No file uploaded." });
      return;
    }
    let resumeText = "";
    let uploadedFile = file;
    if (Array.isArray(file)) uploadedFile = file[0];
    if (!uploadedFile || !uploadedFile.originalFilename) {
      res
        .status(400)
        .json({ error: "Uploaded file is invalid or missing filename." });
      return;
    }
    const filePath = uploadedFile.filepath || uploadedFile.path;
    if (uploadedFile.originalFilename.endsWith(".pdf")) {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      resumeText = data.text;
    } else if (uploadedFile.originalFilename.endsWith(".docx")) {
      const dataBuffer = fs.readFileSync(filePath);
      const { value } = await mammoth.extractRawText({ buffer: dataBuffer });
      resumeText = value;
    } else {
      res.status(400).json({ error: "Unsupported file type." });
      return;
    }
    const customPrompt = `\nPlease analyze the following resume in the context of the job description provided. Strictly check every single line in job description and analyze my resume whether there is a match exactly. Strictly maintain high ATS standards and give scores only to the correct ones. Focus on hard skills which are missing and also soft skills which are missing. Provide the following details.:\nThe match percentage of the resume to the job description. Display this.\nA list of missing keywords accurate ones.\nFinal thoughts on the resume's overall match with the job description in 3 lines.\nRecommendations on how to add the missing keywords and improve the resume in 3-4 points with examples.\nPlease display in the above order don't mention the numbers like 1. 2. etc and strictly follow ATS standards so that analysis will be accurate. Strictly follow the above templates omg. don't keep changing every time.\nStrictly follow the above things and template which has to be displayed and don't keep changing again and again. Don't fucking change the template from above.\nTitle should be Resume analysis and maintain the same title for all. Also if someone uploads the same unchanged resume twice, keep in mind to give the same results. Display new ones only if they have changed their resume according to your suggestions or at least few changes.\nJob Description: ${jobDescription}\nResume: ${resumeText}`;
    const keys = getGeminiApiKeys();
    if (!keys.length) {
      res.status(500).json({ error: "No Gemini API keys set." });
      return;
    }
    const data = await tryGeminiRequest(customPrompt, keys);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
