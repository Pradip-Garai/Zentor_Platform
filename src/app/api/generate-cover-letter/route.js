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
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from 'next/server';
import { geminiApiKeyManager } from "@/lib/utils";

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
  const apiKeys = geminiApiKeyManager.getAllKeys();
  if (apiKeys.length === 0) {
    console.error("No Gemini API keys configured");
    throw new Error("AI service configuration error. Please contact support.");
  }
  
  // Try API keys until one succeeds or all fail
  let lastError = null;
  for (let attempt = 0; attempt < apiKeys.length; attempt++) {
    // Get the next API key to try
    const currentKey = geminiApiKeyManager.getNextKey();
    console.log(`Trying API key ${currentKey.substring(0, 10)}... for cover letter generation`);
    
    try {
      // Initialize Gemini with the current key
      const genAI = new GoogleGenerativeAI(currentKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      // Generate content with this key
      const result = await model.generateContent(prompt);
      const response = result.response;
      const content = response.text();
      
      if (!content || content.trim().length === 0) {
        throw new Error("Empty response from AI model");
      }
      
      console.log("Successfully generated cover letter");
      return content.trim();
    } catch (aiError) {
      // Mark the current key as failed
      geminiApiKeyManager.markKeyAsFailed(currentKey);
      console.error(`API key ${currentKey.substring(0, 10)}... failed:`, aiError.message);
      
      // Store the error to return if all keys fail
      lastError = aiError;
    }
  }
  
  // If all API keys failed, throw an error or use fallback
  console.error("All API keys failed for cover letter generation. Using fallback content.");
  return FALLBACK_CONTENT;
}

export async function generateCoverLetter(data, clientUserId) {
  // Add clear log markers to make it easy to find this function's logs in the console
  console.log("========= COVER LETTER GENERATION START =========");
  console.log("generateCoverLetter called with:", {
    hasData: !!data,
    dataFields: data ? Object.keys(data) : [],
    clientUserId: clientUserId ? `${clientUserId.substring(0, 5)}...` : null,
  });

  if (!data.jobTitle || !data.companyName || !data.jobDescription) {
    console.error("Missing required fields in data:", {
      hasJobTitle: !!data.jobTitle,
      hasCompanyName: !!data.companyName,
      hasJobDescription: !!data.jobDescription
    });
    throw new Error("Missing required fields: job title, company name, or job description");
  }

  // Use the userId passed from the client component
  let userId = clientUserId;
  
  // If no userId provided, this is an error - we require a userId from the client
  if (!userId) {
    console.error("No userId provided to generateCoverLetter");
    throw new Error("Unauthorized - You must be logged in to generate cover letters");
  }
  
  console.log(`Proceeding with cover letter generation for user: ${userId.substring(0, 5)}...`);
  

  // Get user profile data from Firestore
  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    throw new Error("User not found");
  }
    const userData = userSnap.data();
    // Check if user has completed their profile
  // First check for the profileCompleted flag
  if (userData.profileCompleted === true) {
    console.log("User profile is marked as complete");
  } else {
    console.log("Checking if user has required profile fields");
    
    // Check for industry (or specialization)
    const hasIndustry = userData.industry || userData.specialization;
    
    // Check for experience (could be stored in different fields)
    const hasExperience = userData.experience || userData.yearsOfExperience;
    
    // Check for skills
    const hasSkills = Array.isArray(userData.skills) ? userData.skills.length > 0 : 
                      typeof userData.skills === 'string' ? userData.skills.trim().length > 0 : false;
    
    // Check for bio
    const hasBio = userData.bio && userData.bio.trim().length > 0;
    
    if (!hasIndustry || !hasExperience || !hasSkills || !hasBio) {
      console.log("Missing profile fields. Has industry:", hasIndustry, 
                  "Has experience:", hasExperience, 
                  "Has skills:", hasSkills, 
                  "Has bio:", hasBio);
      throw new Error("Please complete your profile with industry, experience, skills, and bio information first");
    }
    
    console.log("All required profile fields are present");
  }const prompt = `
    Write a professional cover letter for a ${data.jobTitle} position at ${
    data.companyName
  }.
    
    About the candidate:
    - Industry: ${userData.industry || userData.specialization || 'Technology'}
    - Years of Experience: ${userData.experience || userData.yearsOfExperience || 'Not specified'}
    - Skills: ${
      Array.isArray(userData.skills) 
        ? userData.skills.join(", ") 
        : (typeof userData.skills === 'string' ? userData.skills : 'Not specified')
    }
    - Professional Background: ${userData.bio || 'Not specified'}
    ${userData.userType === 'student' ? `- Academic Background: ${userData.degree || ''} in ${userData.field || ''} from ${userData.college || ''}` : ''}
    ${userData.userType === 'professional' ? `- Current Position: ${userData.position || ''} at ${userData.company || ''}` : ''}
    ${userData.userType === 'freelancer' ? `- Freelance Expertise: ${userData.expertise || ''}` : ''}
    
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
    try {
    // Use the more reliable key rotation system instead of a single API key
    console.log("Generating cover letter content with key rotation");
    const cleanContent = await generateWithKeyRotation(prompt);
    
    if (!cleanContent || cleanContent.trim().length === 0) {
      console.error("Failed to get content from any API key");
      throw new Error("Failed to generate cover letter content with any available API key");
    }    try {
      console.log(`Saving cover letter to Firestore for user ${userId}`);
      console.log(`Content length: ${cleanContent.length}`);
      
      // Verify the database connection
      if (!db) {
        console.error("Firestore database not initialized!");
        throw new Error("Database connection error. Please try again.");
      }
      
      // Save the cover letter to Firestore
      const coverLetterRef = collection(db, "coverLetters");
        // Create a properly structured document
      const now = new Date();
      const letterData = {
        content: cleanContent,
        jobDescription: data.jobDescription,
        companyName: data.companyName,
        jobTitle: data.jobTitle,
        status: "completed",
        userId: userId,
        createdAt: serverTimestamp(), // Standard Firestore server timestamp
        timestamp: now, // Regular JS Date as backup
        timestampMs: Date.now(), // Milliseconds timestamp as another backup
        createdAtString: now.toISOString() // ISO string representation
      };
      
      console.log("Cover letter data being saved:", {
        contentLength: letterData.content.length,
        jobTitle: letterData.jobTitle,
        companyName: letterData.companyName,
        userId: letterData.userId
      });
      
      // Add the document to Firestore
      const newCoverLetter = await addDoc(coverLetterRef, letterData);
      console.log(`Cover letter document created with ID: ${newCoverLetter.id}`);
      
      // Get the created document with its ID
      const savedDoc = await getDoc(doc(db, "coverLetters", newCoverLetter.id));
      
      if (!savedDoc.exists()) {
        console.error("Failed to retrieve saved document! Document might not be saved correctly.");
        throw new Error("Failed to verify cover letter was saved correctly");
      }
      
      const savedData = savedDoc.data();
      console.log(`Retrieved saved document: content length ${savedData.content?.length || 0}`);
        // Return the data with the document ID      // Make a clean copy of the data without any non-serializable objects
      const coverLetter = {
        id: newCoverLetter.id,
        content: savedData.content,
        jobDescription: savedData.jobDescription,
        companyName: savedData.companyName,
        jobTitle: savedData.jobTitle,
        status: savedData.status,
        userId: savedData.userId,
        // Properly serialize all timestamps as ISO strings
        createdAt: savedData.createdAt ? new Date(savedData.createdAt.toDate()).toISOString() : 
                  savedData.createdAtString || new Date().toISOString(),
        timestampMs: savedData.timestampMs || Date.now()
      };
      console.log("Successfully created cover letter:", coverLetter.id);
      console.log("Cover letter data being returned to client:", {
        id: coverLetter.id,
        companyName: coverLetter.companyName,
        jobTitle: coverLetter.jobTitle,
        contentLength: coverLetter.content.length,
        createdAt: coverLetter.createdAt
      });
      console.log("========= COVER LETTER GENERATION COMPLETE =========");
      
      // Return the cover letter object so it can be accessed by the client
      return coverLetter;
    } catch (dbError) {
      console.error("Database error while saving cover letter:", dbError);
      console.error("Full database error object:", dbError);
      console.log("========= COVER LETTER GENERATION FAILED (DATABASE ERROR) =========");
      throw new Error(`Failed to save cover letter to database: ${dbError.message}`);
    }
  } catch (error) {
    console.error("Error generating cover letter:", error);
      // Provide more specific error messages
    if (!error) {
      throw new Error("An unknown error occurred");
    }

    // Log the full error for debugging
    console.error("Full error object:", error);

    // Handle different types of errors
    if (error.message?.includes("API key")) {
      throw new Error("AI service configuration error. Please contact support.");
    } else if (error.message?.includes("Missing required fields")) {
      throw new Error(error.message);
    } else if (error.message?.includes("complete your profile")) {
      throw new Error(error.message);
    } else if (error.response?.error?.message) {
      throw new Error(`AI service error: ${error.response.error.message}`);    } else if (error.code === 'permission-denied') {
      throw new Error("You don't have permission to create cover letters.");
    } else if (error.message) {
      throw new Error(`Cover letter generation failed: ${error.message}`);
    } else {
      // Generic fallback
      throw new Error("Failed to generate cover letter. Please try again.");
    }
  }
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