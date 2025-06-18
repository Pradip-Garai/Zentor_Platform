import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from './firebase';


export const updateUserData = async (userId, userData) => {
  if (!db || !userId) {
    console.error("Cannot update user data: DB or userId is missing");
    return null;
  }
  
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      ...userData,
      updatedAt: new Date()
    });
    
    return userRef;
  } catch (error) {
    console.error("Error updating user data:", error);
    throw error;
  }
};

export const getUserData = async (userId) => {
  if (!db || !userId) {
    console.error("Cannot get user data: DB or userId is missing");
    return null;
  }
  
  try {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return userSnap.data();
    } else {
      console.log("No user document found for:", userId);
      return null;
    }
  } catch (error) {
    console.error("Error getting user data:", error);
    throw error;
  }
};
