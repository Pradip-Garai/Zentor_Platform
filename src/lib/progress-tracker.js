import { db } from "@/lib/firebase";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  limit,
} from "firebase/firestore";

const INITIAL_PROGRESS = {
  resumeCreated: false,
  coverLetterGenerated: false,
  firstAssessmentCompleted: false,
  joinedCommunity: false,
  completionRate: 0,
  lastUpdated: new Date().toISOString(),
};

export async function initializeUserProgress(userId) {
  console.log("Initializing user progress for:", userId);

  if (!db) {
    console.error("Firebase DB not initialized!");
    throw new Error("Database not initialized");
  }

  try {
    const userProgressRef = doc(db, "userProgress", userId);
    const progressDoc = await getDoc(userProgressRef);

    if (!progressDoc.exists()) {
      console.log("No progress document exists, creating initial progress");
      await setDoc(userProgressRef, INITIAL_PROGRESS);
      return INITIAL_PROGRESS;
    }

    console.log("Progress document exists, returning existing data");
    return progressDoc.data();
  } catch (error) {
    console.error("Error initializing user progress:", error);
    throw new Error("Failed to initialize user progress");
  }
}

export async function updateUserProgress(userId, progressUpdates) {
  console.log("Updating user progress:", { userId, progressUpdates });

  if (!db) {
    console.error("Firebase DB not initialized!");
    throw new Error("Database not initialized");
  }

  if (!userId) {
    console.error("No userId provided to updateUserProgress");
    throw new Error("User ID is required");
  }

  try {
    const userProgressRef = doc(db, "userProgress", userId);
    const progressDoc = await getDoc(userProgressRef);

    if (!progressDoc.exists()) {
      console.log("Progress document doesn't exist, initializing first");
      await initializeUserProgress(userId);
    }

    // Calculate completion rate
    const currentProgress = progressDoc.exists()
      ? progressDoc.data()
      : INITIAL_PROGRESS;

    // Create updated progress object
    const updatedProgress = {
      ...currentProgress,
      ...progressUpdates,
      lastUpdated: new Date().toISOString(),
    };

    // Calculate completion based on all required tasks
    const tasks = [
      updatedProgress.resumeCreated,
      updatedProgress.coverLetterGenerated,
      updatedProgress.firstAssessmentCompleted,
      updatedProgress.joinedCommunity,
    ];

    const completedTasks = tasks.filter(Boolean).length;
    const completionRate = (completedTasks / tasks.length) * 100;

    // Update the document with new progress and completion rate
    await updateDoc(userProgressRef, {
      ...progressUpdates,
      completionRate,
      lastUpdated: new Date().toISOString(),
    });

    // Get and return the updated document
    const updatedDoc = await getDoc(userProgressRef);
    return updatedDoc.data();
  } catch (error) {
    console.error("Error updating user progress:", error);
    throw new Error("Failed to update user progress");
  }
}

export async function getUserProgress(userId) {
  console.log("Getting user progress for:", userId);

  if (!db) {
    console.error("Firebase DB not initialized!");
    throw new Error("Database not initialized");
  }

  // Check if the user has any resumes
  const resumesRef = collection(db, "resumes");
  const resumeQuery = query(
    resumesRef,
    where("userId", "==", userId),
    limit(1)
  );
  const resumeSnapshot = await getDocs(resumeQuery);

  // Check if the user has any community posts
  const communityPostsRef = collection(db, "communityPosts");
  const communityQuery = query(
    communityPostsRef,
    where("userId", "==", userId),
    limit(1)
  );
  const communitySnapshot = await getDocs(communityQuery);

  if (!userId) {
    console.error("No user ID provided to getUserProgress");
    throw new Error("User ID is required");
  }

  try {
    const userProgressRef = doc(db, "userProgress", userId);
    const progressDoc = await getDoc(userProgressRef);

    let currentProgress;
    if (!progressDoc.exists()) {
      console.log("No progress document found, initializing");
      currentProgress = await initializeUserProgress(userId);
    } else {
      currentProgress = progressDoc.data();
    }

    // Check for resumes and community posts and update progress if needed
    const hasResume = !resumeSnapshot.empty;
    const hasCommunityPost = !communitySnapshot.empty;

    const progressUpdates = {};
    let needsUpdate = false;

    if (hasResume && !currentProgress.resumeCreated) {
      console.log("Found resume for user, will update progress");
      progressUpdates.resumeCreated = true;
      needsUpdate = true;
    }

    if (hasCommunityPost && !currentProgress.joinedCommunity) {
      console.log("Found community post for user, will update progress");
      progressUpdates.joinedCommunity = true;
      needsUpdate = true;
    }

    // Update progress if needed
    if (needsUpdate) {
      console.log("Updating progress with:", progressUpdates);
      currentProgress = await updateUserProgress(userId, progressUpdates);
    }

    console.log("Retrieved user progress:", currentProgress);
    return currentProgress;
  } catch (error) {
    console.error("Error getting user progress:", error);
    throw new Error("Failed to get user progress");
  }
}

export function calculateProgressPercentage(progress) {
  if (!progress) return 0;

  const tasks = [
    progress.resumeCreated,
    progress.coverLetterGenerated,
    progress.firstAssessmentCompleted,
    progress.communityPostCreated,
  ];

  const completedTasks = tasks.filter(Boolean).length;
  return (completedTasks / tasks.length) * 100;
}
