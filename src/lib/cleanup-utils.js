import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, deleteDoc } from "firebase/firestore";

/**
 * Deletes user answers from the UserAnswer collection after feedback has been generated
 * @param {string} userId - The user ID
 * @param {string} questionId - The question ID (optional)
 * @returns {Promise<number>} - Number of deleted records
 */
export async function deleteUserAnswersAfterFeedback(userId, questionId = null) {
  try {
    // Create query based on parameters
    let q;
    if (questionId) {
      // If we have both userId and questionId
      q = query(
        collection(db, "UserAnswer"),
        where("userId", "==", userId),
        where("question", "==", questionId)
      );
    } else {
      // If we only have userId
      q = query(collection(db, "UserAnswer"), where("userId", "==", userId));
    }

    const snapshot = await getDocs(q);
    
    console.log(`Deleting ${snapshot.docs.length} user answers after generating feedback`);
    
    // Delete each document
    const deletePromises = snapshot.docs.map(async (doc) => {
      await deleteDoc(doc.ref);
    });
    
    await Promise.all(deletePromises);
    return snapshot.docs.length;
  } catch (error) {
    console.error("Error deleting user answers:", error);
    throw error;
  }
}

/**
 * Deletes user answers from the specified collection after feedback has been generated
 * @param {string} collectionName - The collection name (e.g., 'UserAnswer', 'technicalInterviewAnswers')
 * @param {string} fieldName - The field name to query on (e.g., 'userId', 'mockIdRef')
 * @param {string} fieldValue - The value to match
 * @returns {Promise<number>} - Number of deleted records
 */
export async function deleteRecordsAfterFeedback(collectionName, fieldName, fieldValue) {
  try {
    const q = query(
      collection(db, collectionName),
      where(fieldName, "==", fieldValue)
    );
    
    const snapshot = await getDocs(q);
    
    console.log(`Deleting ${snapshot.docs.length} records from ${collectionName} after generating feedback`);
    
    // Delete each document
    const deletePromises = snapshot.docs.map(async (doc) => {
      await deleteDoc(doc.ref);
    });
    
    await Promise.all(deletePromises);
    return snapshot.docs.length;
  } catch (error) {
    console.error(`Error deleting records from ${collectionName}:`, error);
    throw error;
  }
}
