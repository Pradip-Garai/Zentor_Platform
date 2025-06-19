"use server";

// import { db } from "@/lib/prisma";
import { getSession, auth } from './auth';
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash"
});

export const generateAIInsights = async (industry) => {
    const prompt = `
          Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:
          {
            "salaryRanges": [
              { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
            ],
            "growthRate": number,
            "demandLevel": "High" | "Medium" | "Low",
            "topSkills": ["skill1", "skill2"],
            "marketOutlook": "Positive" | "Neutral" | "Negative",
            "keyTrends": ["trend1", "trend2"],
            "recommendedSkills": ["skill1", "skill2"]
          }
          
          IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
          Include at least 5 common roles for salary ranges.
          Growth rate should be a percentage.
          Include at least 5 skills and trends.
        `;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();

    const data = JSON.parse(cleanedText);
    
    // Convert values to match Prisma enum formats
    if (data.demandLevel) {
        // Map "High", "Medium", "Low" to "HIGH", "MEDIUM", "LOW"
        const demandLevelMap = {
            "High": "HIGH",
            "Medium": "MEDIUM", 
            "Low": "LOW"
        };
        data.demandLevel = demandLevelMap[data.demandLevel] || "MEDIUM";
    }
    
    if (data.marketOutlook) {
        // Map "Positive", "Neutral", "Negative" to "POSITIVE", "NEUTRAL", "NEGATIVE"
        const marketOutlookMap = {
            "Positive": "POSITIVE",
            "Neutral": "NEUTRAL",
            "Negative": "NEGATIVE"
        };
        data.marketOutlook = marketOutlookMap[data.marketOutlook] || "NEUTRAL";
    }

    return data;
};

export async function getIndustryInsights() {
    const { userId } = await auth();
    if (!userId) {
        throw new Error("Unauthorized");
    }

    // Since the db import is commented out, let's return mock data
    // In a real app, you would use a database
    return {
        id: 'mock-id',
        industry: 'Technology',
        salaryRanges: [
            { role: 'Software Engineer', min: 70000, max: 150000, median: 110000, location: 'US' },
            { role: 'Data Scientist', min: 80000, max: 160000, median: 120000, location: 'US' },
            { role: 'UX Designer', min: 65000, max: 130000, median: 95000, location: 'US' },
            { role: 'Product Manager', min: 85000, max: 180000, median: 130000, location: 'US' },
            { role: 'DevOps Engineer', min: 80000, max: 160000, median: 115000, location: 'US' }
        ],
        growthRate: 12.5,
        demandLevel: 'HIGH',
        topSkills: ['JavaScript', 'Python', 'Cloud Computing', 'AI/ML', 'Data Analysis'],
        marketOutlook: 'POSITIVE',
        keyTrends: [
            'Remote Work', 
            'AI Integration', 
            'Cloud Migration', 
            'Cybersecurity Focus', 
            'Agile Development'
        ],
        recommendedSkills: ['React', 'AWS', 'Machine Learning', 'TypeScript', 'Docker'],
        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    };

    if (!user) {
        throw new Error("User not found");
    }

    if (!user.industryInsight) {
        const insights = await generateAIInsights(user.industry);

        const industryInsight = await db.industryInsight.create({
            data: {
                industry: user.industry,
                ...insights,
                nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 
            },
        });
        return industryInsight;
    }

    return user.industryInsight;
}