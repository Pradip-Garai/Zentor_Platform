"use server";

import { db } from "@/lib/firebase";
import { 
  doc, 
  getDoc, 
  updateDoc
} from 'firebase/firestore';

// Add user data during onboarding
export async function updateUserOnboardingStatus(userData) {
  try {
    // Get current user
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error("Unauthorized");
    }
    const userId = currentUser.uid;

    // Get the user document
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      throw new Error("User not found");
    }

    // Update the user document with onboarding data
    await updateDoc(userRef, {
      ...userData,
      profileCompleted: true,
      updatedAt: new Date()
    });

    return { success: true };
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw new Error(error.message || "Failed to update user profile");
  }
}

// Get user profile data
export async function getUserProfile() {
  try {
    // Get current user
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error("Unauthorized");
    }
    const userId = currentUser.uid;

    // Get the user document
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      throw new Error("User not found");
    }

    const userData = userSnap.data();
    return userData;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw new Error(error.message || "Failed to fetch user profile");
  }
}
