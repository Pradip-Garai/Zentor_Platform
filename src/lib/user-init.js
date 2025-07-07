import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
// import { updateUserProgress } from './dashboard';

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
      
      // Removed userProgress collection creation
      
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
    // Removed userProgress update logic
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
}
