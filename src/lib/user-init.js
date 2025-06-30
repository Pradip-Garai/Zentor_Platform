import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { recordUserActivity } from './dashboard';

/**
 * Initializes a new user's data in Firebase
 * @param {string} userId - The user's ID
 * @param {Object} userData - Basic user data (name, email, etc.)
 * @returns {Promise<void>}
 */
export async function initializeUser(userId, userData = {}) {
  if (!userId) {
    throw new Error("User ID is required for initialization");
  }

  const db = getFirestore();
  
  try {
    // Check if user already exists
    const userDoc = await getDoc(doc(db, "users", userId));
    
    if (!userDoc.exists()) {
      console.log("Initializing new user:", userId);
      
      // Create user document
      await setDoc(doc(db, "users", userId), {
        ...userData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      // Initialize progress
      await setDoc(doc(db, "userProgress", userId), {
        resumeCreated: false,
        coverLetterGenerated: false,
        firstAssessmentCompleted: false,
        profileCompleted: false,
        joinedCommunity: false,
        completionRate: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      // Record initial activity
      await recordUserActivity(userId, "Joined Zentor");
      
      console.log("User initialized successfully");
    }
  } catch (error) {
    console.error("Error initializing user:", error);
    throw error;
  }
}

/**
 * Updates a user's profile information
 * @param {string} userId - The user's ID
 * @param {Object} profileData - The profile data to update
 * @returns {Promise<void>}
 */
export async function updateUserProfile(userId, profileData) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  
  try {
    // Update user document
    await setDoc(doc(db, "users", userId), {
      ...profileData,
      updatedAt: serverTimestamp()
    }, { merge: true });
    
    // Check if this is the first time completing profile
    const progressDoc = await getDoc(doc(db, "userProgress", userId));
    
    if (progressDoc.exists() && !progressDoc.data().profileCompleted) {
      // Update progress
      await setDoc(doc(db, "userProgress", userId), {
        profileCompleted: true,
        updatedAt: serverTimestamp()
      }, { merge: true });
      
      // Record activity
      await recordUserActivity(userId, "Completed profile");
    }
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
}
