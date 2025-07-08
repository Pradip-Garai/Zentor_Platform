"use server";

import { db } from "@/lib/firebase";
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  doc, 
  getDoc, 
  deleteDoc, 
  serverTimestamp, 
  orderBy 
} from 'firebase/firestore';
import { OpenAI } from "openai";
import { NextResponse } from 'next/server';
import { groqApiKeyManager } from "@/lib/utils";

// Fallback content in case all API keys fail
const FALLBACK_CONTENT = `
# Professional Cover Letter

[Your Name]
[Your Address]
[City, State ZIP Code]
[Your Email]
[Your Phone Number]
[Date]

[Recipient Name]
[Company Name]
[Company Address]
[City, State ZIP Code]

Dear Hiring Manager,

I am writing to express my interest in the open position at your company. With my background and skills, I believe I would be a valuable addition to your team.

In my previous roles, I have developed expertise in relevant areas that align with your requirements. I am particularly skilled at problem-solving and collaboration, and I have a track record of delivering results.

I am excited about the opportunity to bring my unique perspective and skills to your organization. I am confident that my experience and enthusiasm make me an excellent candidate for this position.

Thank you for your time and consideration. I look forward to the possibility of discussing how my background and skills would be a good fit for your team.

Sincerely,

[Your Name]
`;

// Helper function to try multiple API keys until one works
async function generateWithKeyRotation(prompt) {
  // Get all available API keys
  const apiKeys = groqApiKeyManager.getAllKeys();
  if (apiKeys.length === 0) {
    console.error("No Groq API keys configured");
    throw new Error("AI service configuration error. Please contact support.");
  }

  // Try API keys until one succeeds or all fail
  let lastError = null;
  for (let attempt = 0; attempt < apiKeys.length; attempt++) {
    // Get the next API key to try
    const currentKey = groqApiKeyManager.getNextKey();
    console.log(`Trying Groq API key ${currentKey.substring(0, 10)}... for cover letter generation`);

    try {
      const openai = new OpenAI({
        apiKey: currentKey,
        baseURL: "https://api.groq.com/openai/v1"
      });

      const result = await openai.chat.completions.create({
        model: "llama3-70b-8192",
        messages: [
          { role: "system", content: "You are a helpful assistant." },
          { role: "user", content: prompt }
        ],
        temperature: 0.5,
        max_tokens: 2048
      });

      let content = result.choices[0]?.message?.content || "";
      if (!content || content.trim().length === 0) {
        throw new Error("Empty response from Groq AI model");
      }

      // Remove lines that are only ===, ---, or similar separators
      content = content
        .split('\n')
        .filter(line => !/^\s*([=\-_*~])\1{2,}\s*$/.test(line))
        .join('\n');

      console.log("Successfully generated cover letter");
      return content.trim();
    } catch (aiError) {
      // Mark the current key as failed
      groqApiKeyManager.markKeyAsFailed(currentKey);
      console.error(`Groq API key ${currentKey.substring(0, 10)}... failed:`, aiError.message);

      // Store the error to return if all keys fail
      lastError = aiError;
    }
  }

  // If all API keys failed, throw an error or use fallback
  console.error("All Groq API keys failed for cover letter generation. Using fallback content.");
  return FALLBACK_CONTENT;
}

export async function generateCoverLetter(data) {
  if (!data.jobTitle || !data.companyName || !data.jobDescription) {
    throw new Error("Missing required fields: job title, company name, or job description");
  }

  // Build the prompt for the AI model
  const prompt = `Write a professional cover letter for the position of ${data.jobTitle} at ${data.companyName}.\n\nJob Description: ${data.jobDescription}\n\nFormat the letter in markdown.`;

  // Generate the cover letter using Groq
  const content = await generateWithKeyRotation(prompt);

  return {
    content,
    jobTitle: data.jobTitle,
    companyName: data.companyName,
    jobDescription: data.jobDescription,
    status: "completed",
    createdAt: new Date().toISOString(),
  };
}

export async function getCoverLetters(clientUserId) {
  try {
    // Use the userId passed from the client component
    const userId = clientUserId;
    
    // If no userId provided, this is an error - we require a userId from the client
    if (!userId) {
      console.log("No client userId provided, cannot fetch cover letters");
      return [];
    }

    console.log(`Getting all cover letters for user ${userId}`);

    // Verify Firebase connection
    if (!db) {
      console.error("Firestore database connection not available");
      throw new Error("Database connection error");
    }

    // Check if user exists in Firestore
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);    if (!userSnap.exists()) {
      // Instead of throwing an error, return an empty array if user does not exist
      console.log("User profile not found, returning empty cover letters array");
      return [];
    }
    
    // Get all cover letters for this user
    try {
      const coverLetterRef = collection(db, "coverLetters");
      
      console.log(`Constructing query for user ${userId}`);
      
      let querySnapshot1 = { size: 0, empty: true, docs: [], forEach: () => {} };
      let querySnapshot2 = { size: 0, empty: true, docs: [], forEach: () => {} };
      
      // Try querying with index - but have fallback if index isn't ready
      try {
        // Try two different queries - one with serverTimestamp and one with our backup timestamp
        // This ensures we catch documents that might not have a resolved serverTimestamp yet
        const q1 = query(
          coverLetterRef, 
          where("userId", "==", userId),
          orderBy("createdAt", "desc")
        );
        
        console.log("Executing first cover letters query with createdAt...");
        querySnapshot1 = await getDocs(q1);
        console.log(`Query 1 returned ${querySnapshot1.size} documents`);
      } catch (indexError) {
        console.warn("Index error on createdAt query:", indexError.message);
        console.log("Falling back to non-indexed query...");
        
        // Fallback to a simple query without ordering if index isn't ready
        const simpleQuery = query(
          coverLetterRef, 
          where("userId", "==", userId)
        );
        querySnapshot1 = await getDocs(simpleQuery);
      }
      
      try {
        const q2 = query(
          coverLetterRef, 
          where("userId", "==", userId),
          orderBy("timestamp", "desc")
        );
        
        console.log("Executing second cover letters query with timestamp...");
        querySnapshot2 = await getDocs(q2);
        console.log(`Query 2 returned ${querySnapshot2.size} documents`);
      } catch (indexError) {
        console.warn("Index error on timestamp query:", indexError.message);
        // We already have results from the first query or its fallback,
        // so we can proceed with empty results for this one
      }
      
      // Merge the results, removing duplicates by ID
      const mergedDocs = new Map();
      
      // Add all docs from query 1
      querySnapshot1.forEach(doc => {
        mergedDocs.set(doc.id, doc);
      });
      
      // Add docs from query 2 if they're not already in the map
      querySnapshot2.forEach(doc => {
        if (!mergedDocs.has(doc.id)) {
          mergedDocs.set(doc.id, doc);
        }
      });
      
      console.log(`Merged queries returned ${mergedDocs.size} unique documents`);
      
      // Create a merged querySnapshot-like object
      const querySnapshot = {
        size: mergedDocs.size,
        empty: mergedDocs.size === 0,
        forEach: callback => mergedDocs.forEach((doc) => callback(doc))
      };
      
      // If no cover letters found, return empty array instead of throwing an error
      if (querySnapshot.empty) {
        console.log("No cover letters found for user, returning empty array");
        return [];
      }
      
      const coverLetters = [];
      
      // Process each document
      querySnapshot.forEach(doc => {
        try {
          const data = doc.data();
          console.log(`Processing document ${doc.id}, has content: ${Boolean(data.content)}`);
          
          const coverLetter = {
            id: doc.id,
            content: data.content || "",
            jobTitle: data.jobTitle || "",
            companyName: data.companyName || "",
            jobDescription: data.jobDescription || "",
            status: data.status || "completed",
            // Convert Firestore timestamp to JS Date to avoid serialization issues
            createdAt: data.createdAt ? new Date(data.createdAt.toDate()).toISOString() : new Date().toISOString()
          };
          
          // Log data existence
          console.log(`Document ${doc.id} processed: content length ${coverLetter.content.length}, jobTitle: ${coverLetter.jobTitle}`);
          
          coverLetters.push(coverLetter);
        } catch (docError) {
          console.error(`Error processing document ${doc.id}:`, docError);
          // Continue processing other documents
        }
      });      console.log(`Successfully processed ${coverLetters.length} cover letters`);
      
      // Just to be sure, sort by creation date (newest first)
      coverLetters.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      return coverLetters;
    } catch (queryError) {
      console.error("Error querying cover letters:", queryError);
      // Return empty array instead of throwing error
      return [];
    }
  } catch (error) {
    console.error("Error in getCoverLetters:", error);
    // For authentication errors, we should still throw
    if (error.message === "Unauthorized") {
      throw error;
    }
    // For other errors, return empty array
    return [];
  }
}

export async function getCoverLetter(id, clientUserId) {
  try {
    // Verbose debugging for API call parameters
    console.log("getCoverLetter called with:", {
      id: id,
      id_type: typeof id,
      id_length: id?.length,
      clientUserId: clientUserId ? clientUserId.substring(0, 5) + "..." : null,
      userId_type: typeof clientUserId,
    });
    
    // Validate inputs
    if (!id || id === 'undefined') {
      console.error("Invalid cover letter ID provided:", id);
      return null;
    }
    
    // Use the userId passed from the client component
    const userId = clientUserId;
    
    // If no userId provided, this is an error - we require a userId from the client
    if (!userId) {
      console.log("No client userId provided, cannot fetch cover letter");
      return null;
    }

    console.log(`Getting cover letter with ID ${id} for user ${userId}`);
    
    // Check if Firestore is initialized
    if (!db) {
      console.error("Firestore database not initialized");
      throw new Error("Database connection error");
    }
    
    // Get the cover letter document with retry
    let attempts = 0;
    let coverLetterSnap = null;
    
    while (attempts < 2) {
      try {
        const coverLetterRef = doc(db, "coverLetters", id);
        coverLetterSnap = await getDoc(coverLetterRef);
        break; // Exit loop if successful
      } catch (retryError) {
        attempts++;
        console.error(`Error fetching cover letter (attempt ${attempts}/2):`, retryError);
        if (attempts < 2) {
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000));
        } else {
          throw retryError; // Re-throw after max attempts
        }
      }
    }

    if (!coverLetterSnap || !coverLetterSnap.exists()) {
      console.log(`Cover letter with ID ${id} does not exist`);
      return null;
    }

    // Check if this cover letter belongs to the current user
    const data = coverLetterSnap.data();
    if (!data || data.userId !== userId) {
      console.log(`Cover letter with ID ${id} does not belong to user ${userId}`);
      return null; // Don't throw an error, just return null to trigger not-found
    }

    console.log(`Successfully retrieved cover letter with ID ${id}`);
    console.log(`Content present: ${Boolean(data.content)}, Length: ${data.content?.length || 0}`);
    
    // Create a clean object to return
    const result = {
      id: coverLetterSnap.id,
      content: data.content || "",
      jobTitle: data.jobTitle || "",
      companyName: data.companyName || "",
      jobDescription: data.jobDescription || "",
      status: data.status || "completed",
      // Convert Firestore timestamp to JS Date to avoid serialization issues
      createdAt: data.createdAt ? new Date(data.createdAt.toDate()).toISOString() : new Date().toISOString()
    };
    
    return result;
  } catch (error) {
    console.error("Error fetching cover letter:", error);
    // Return null instead of throwing to trigger not-found page
    return null;
  }
}

export async function deleteCoverLetter(id, clientUserId) {
  try {
    // Use the userId passed from the client component
    const userId = clientUserId;
    
    // If no userId provided, this is an error - we require a userId from the client
    if (!userId) {
      throw new Error("Unauthorized - You must be logged in to delete cover letters");
    }

    // Get the cover letter document first
    const coverLetterRef = doc(db, "coverLetters", id);
    const coverLetterSnap = await getDoc(coverLetterRef);

    if (!coverLetterSnap.exists()) {
      throw new Error("Cover letter not found");
    }

    // Check if this cover letter belongs to the current user
    const data = coverLetterSnap.data();
    if (data.userId !== userId) {
      throw new Error("You don't have permission to delete this cover letter");
    }

    // Delete the document
    await deleteDoc(coverLetterRef);
    return { success: true };
  } catch (error) {
    console.error("Error deleting cover letter:", error);
    throw new Error(error.message || "Failed to delete cover letter");
  }
}

// Get user onboarding status
export async function getUserOnboardingStatus(clientUserId) {
  try {
    // Use the userId passed from the client component
    const userId = clientUserId;
    
    // If no userId provided, this is an error - we require a userId from the client
    if (!userId) {
      console.log("No client userId provided for onboarding status");
      return { isOnboarded: false, profileData: null };
    }

    // Get the user document
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      throw new Error("User not found");
    }    const userData = userSnap.data();
    
    // Check if profile is explicitly marked as completed or has all required fields
    const hasIndustry = userData.industry || userData.specialization;
    const hasExperience = userData.experience || userData.yearsOfExperience;
    const hasSkills = Array.isArray(userData.skills) ? userData.skills.length > 0 : 
                      typeof userData.skills === 'string' ? userData.skills.trim().length > 0 : false;
    const hasBio = userData.bio && userData.bio.trim().length > 0;
    const hasRequiredFields = hasIndustry && hasExperience && hasSkills && hasBio;
    
    // Log the status for debugging
    console.log(`User ${userId} onboarding status:`, {
      profileCompleted: userData.profileCompleted === true,
      hasRequiredFields,
      hasIndustry,
      hasExperience,
      hasSkills,
      hasBio
    });
    
    return { 
      isOnboarded: userData.profileCompleted === true || hasRequiredFields,
      profileData: userData
    };
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    throw new Error(error.message || "Failed to check onboarding status");
  }
}