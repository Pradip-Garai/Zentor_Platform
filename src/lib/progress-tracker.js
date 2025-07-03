import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const INITIAL_PROGRESS = {
  resumeCreated: false,
  coverLetterCreated: false,
  firstAssessmentCompleted: false,
  communityPostCreated: false,
  lastUpdated: new Date().toISOString(),
};

export async function initializeUserProgress(userId) {
  const userProgressRef = doc(db, "userProgress", userId);
  const progressDoc = await getDoc(userProgressRef);

  if (!progressDoc.exists()) {
    await setDoc(userProgressRef, INITIAL_PROGRESS);
    return INITIAL_PROGRESS;
  }

  return progressDoc.data();
}

export async function updateUserProgress(userId, progressField, value) {
  const userProgressRef = doc(db, "userProgress", userId);

  await updateDoc(userProgressRef, {
    [progressField]: value,
    lastUpdated: new Date().toISOString(),
  });

  const updatedDoc = await getDoc(userProgressRef);
  return updatedDoc.data();
}

export async function getUserProgress(userId) {
  const userProgressRef = doc(db, "userProgress", userId);
  const progressDoc = await getDoc(userProgressRef);

  if (!progressDoc.exists()) {
    return await initializeUserProgress(userId);
  }

  return progressDoc.data();
}

export function calculateProgressPercentage(progress) {
  if (!progress) return 0;

  const tasks = [
    "resumeCreated",
    "coverLetterCreated",
    "firstAssessmentCompleted",
    "communityPostCreated",
  ];
  const completedTasks = tasks.filter((task) => progress[task]).length;
  return (completedTasks / tasks.length) * 100;
}
