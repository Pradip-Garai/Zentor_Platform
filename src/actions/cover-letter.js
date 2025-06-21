'use server';

import { GoogleGenerativeAI } from '@google/generative-ai';
import { db, auth } from '@/lib/firebase';
import { 
  doc, 
  getDoc 
} from 'firebase/firestore';
import { getAuth as getAuthClient } from 'firebase/auth';

// Initialize Google AI
async function initializeAI() {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables");
  }

  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
}

// Generate a cover letter using the Google Gemini AI
export async function generateCoverLetter(data, userId) {
  if (!data.jobTitle || !data.companyName || !data.jobDescription) {
    throw new Error("Missing required fields: job title, company name, or job description");
  }

  try {
    // Check if user ID is provided
    if (!userId) {
      // Try to get current user
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error("Unauthorized - User ID is required");
      }
      userId = currentUser.uid;
    }

    console.log("Generating cover letter for user:", userId);

    // Get user profile data from Firestore
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      throw new Error("User not found");
    }
    
    const userData = userSnap.data();    // Check if user has completed their profile
    const hasIndustry = userData.industry || userData.specialization; 
    const hasExperience = 
      userData.experience !== undefined || 
      userData.yearsOfExperience !== undefined || 
      userData.yearsOfExperience === 0 ||
      userData.experience === 0;
    const hasSkills = userData.skills && (
      typeof userData.skills === 'string' ? userData.skills.trim() !== '' : 
      Array.isArray(userData.skills) ? userData.skills.length > 0 : false
    );
    const hasBio = userData.bio && userData.bio.trim() !== '';
    
    console.log("Profile check: ", { 
      hasIndustry, hasExperience, hasSkills, hasBio,
      industry: userData.industry,
      specialization: userData.specialization,
      experience: userData.experience,
      experienceType: typeof userData.experience,
      yearsOfExperience: userData.yearsOfExperience,
      yearsOfExperienceType: typeof userData.yearsOfExperience,
      skillsType: typeof userData.skills,
      skills: userData.skills,
      bio: userData.bio
    });
    
    if (!hasIndustry || !hasExperience || !hasSkills || !hasBio) {
      throw new Error("Please complete your profile with industry, experience, skills, and bio information first");
    }// Construct the prompt for the AI    // Safely get experience value, handling both field names and ensuring 0 is valid
    const experienceValue = () => {
      if (userData.yearsOfExperience !== undefined) return userData.yearsOfExperience;
      if (userData.experience !== undefined) return userData.experience;
      return '0';
    };
    
    // Get skills as a formatted string
    const skillsValue = () => {
      if (!userData.skills) return 'Not specified';
      if (typeof userData.skills === 'string' && userData.skills.trim() !== '') 
        return userData.skills;
      if (Array.isArray(userData.skills) && userData.skills.length > 0) 
        return userData.skills.join(', ');
      return 'Not specified';
    };
    
    const prompt = `
      Write a professional cover letter for a ${data.jobTitle} position at ${data.companyName}.
      
      About the candidate:
      - Industry: ${userData.industry || userData.specialization || 'Technology'}
      - Years of Experience: ${experienceValue()}
      - Skills: ${skillsValue()}
      - Professional Background: ${userData.bio || 'Not specified'}
      
      Job Description:
      ${data.jobDescription}
      
      Requirements:
      1. Use a professional, enthusiastic tone
      2. Highlight relevant skills and experience
      3. Show understanding of the company's needs
      4. Keep it concise (max 400 words)
      5. Use proper business letter formatting in markdown
      6. Include specific examples of achievements
      7. Relate candidate's background to job requirements
      
      Format the letter in markdown.
    `;
    
    // Initialize AI model
    const model = await initializeAI();
    
    // Generate content
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const content = response.text();
    
    if (!content || content.trim().length === 0) {
      throw new Error("Generated content is empty");
    }

    const cleanContent = content.trim();

    // Return the generated content directly without storing
    return {
      content: cleanContent,
      jobDescription: data.jobDescription,
      companyName: data.companyName,
      jobTitle: data.jobTitle,
      status: "completed",
      createdAt: new Date().toISOString()
    };
  } catch (error) {
    console.error("Error generating cover letter:", error);
    
    if (error.message?.includes("API key")) {
      throw new Error("AI service configuration error");
    } else {
      throw new Error(error.message || "Failed to generate cover letter");
    }
  }
}

// Get user onboarding status
export async function getUserOnboardingStatus(userId) {
  try {
    console.log("getUserOnboardingStatus called with userId:", userId);
    
    // Check if user ID is provided
    if (!userId) {
      // Try to get current user
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error("Unauthorized - User ID is required");
      }
      userId = currentUser.uid;
    }

    console.log("Fetching user data for userId:", userId);

    // Get the user document
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      throw new Error("User not found");
    }

    const userData = userSnap.data();
    
    console.log("User data retrieved:", {
      profileCompleted: userData.profileCompleted,
      industry: userData.industry,
      specialization: userData.specialization,
      experience: userData.experience,
      yearsOfExperience: userData.yearsOfExperience,
      skillsType: typeof userData.skills,
      skills: userData.skills,
      bio: userData.bio
    });
    
    return { 
      isOnboarded: userData.profileCompleted === true,
      profileData: userData
    };
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    throw new Error(error.message || "Failed to check onboarding status");
  }
}
