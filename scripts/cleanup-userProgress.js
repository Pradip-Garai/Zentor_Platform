/**
 * Cleanup script for removing userProgress collection
 * and migrating any existing progress data to the users collection
 */

const { getFirestore, collection, doc, getDocs, getDoc, updateDoc, deleteDoc, writeBatch } = require('firebase/firestore');
const { initializeApp } = require('firebase/app');
const firebaseConfig = require('../lib/firebase-config');

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/**
 * Migrates progress data from userProgress to users collection
 */
async function migrateProgressData() {
  console.log('Starting migration of userProgress data to users collection...');
  
  try {
    // Get all documents in userProgress collection
    const progressSnapshot = await getDocs(collection(db, 'userProgress'));
    
    if (progressSnapshot.empty) {
      console.log('No userProgress documents found, nothing to migrate.');
      return;
    }
    
    console.log(`Found ${progressSnapshot.size} userProgress documents to migrate.`);
    
    let successCount = 0;
    let failCount = 0;
    
    // Process in batches to avoid writing too many documents at once
    const batchSize = 500;
    let batch = writeBatch(db);
    let batchCount = 0;
    
    for (const progressDoc of progressSnapshot.docs) {
      const userId = progressDoc.id;
      const progressData = progressDoc.data();
      
      try {
        // Get the user document
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
          console.warn(`User document not found for userId: ${userId}, skipping migration`);
          failCount++;
          continue;
        }
        
        // Extract progress fields from userProgress document
        const progressFields = {
          resumeCreated: progressData.resumeCreated || false,
          coverLetterGenerated: progressData.coverLetterGenerated || false,
          firstAssessmentCompleted: progressData.firstAssessmentCompleted || false,
          profileCompleted: progressData.profileCompleted || false,
          joinedCommunity: progressData.joinedCommunity || false,
          completionRate: progressData.completionRate || 0,
        };
        
        // Optional - keep track of when first assessment was completed
        if (progressData.firstAssessmentCompletedAt) {
          progressFields.firstAssessmentCompletedAt = progressData.firstAssessmentCompletedAt;
        }
        
        // Add to batch
        batch.update(userRef, progressFields);
        batchCount++;
        
        // If batch is full, commit it
        if (batchCount >= batchSize) {
          await batch.commit();
          batch = writeBatch(db);
          batchCount = 0;
        }
        
        successCount++;
      } catch (error) {
        console.error(`Error migrating progress for user ${userId}:`, error);
        failCount++;
      }
    }
    
    // Commit any remaining batch operations
    if (batchCount > 0) {
      await batch.commit();
    }
    
    console.log(`Migration completed. Success: ${successCount}, Failed: ${failCount}`);
  } catch (error) {
    console.error('Error during migration:', error);
  }
}

/**
 * Deletes all documents in the userProgress collection
 */
async function deleteUserProgressCollection() {
  console.log('Deleting userProgress collection...');
  
  try {
    // Get all documents in userProgress collection
    const progressSnapshot = await getDocs(collection(db, 'userProgress'));
    
    if (progressSnapshot.empty) {
      console.log('No userProgress documents found, nothing to delete.');
      return;
    }
    
    console.log(`Found ${progressSnapshot.size} userProgress documents to delete.`);
    
    // Process in batches to avoid deleting too many documents at once
    const batchSize = 500;
    let batch = writeBatch(db);
    let batchCount = 0;
    let totalDeleted = 0;
    
    for (const progressDoc of progressSnapshot.docs) {
      // Add delete operation to batch
      const docRef = doc(db, 'userProgress', progressDoc.id);
      batch.delete(docRef);
      batchCount++;
      
      // If batch is full, commit it
      if (batchCount >= batchSize) {
        await batch.commit();
        totalDeleted += batchCount;
        console.log(`Deleted ${totalDeleted} documents so far...`);
        batch = writeBatch(db);
        batchCount = 0;
      }
    }
    
    // Commit any remaining batch operations
    if (batchCount > 0) {
      await batch.commit();
      totalDeleted += batchCount;
    }
    
    console.log(`Successfully deleted ${totalDeleted} userProgress documents.`);
  } catch (error) {
    console.error('Error deleting userProgress collection:', error);
  }
}

/**
 * Main function to run the cleanup process
 */
async function runCleanup() {
  try {
    console.log('Starting userProgress cleanup script...');
    
    // First migrate any existing data
    await migrateProgressData();
    
    // Then delete all userProgress documents
    await deleteUserProgressCollection();
    
    console.log('Cleanup completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Cleanup process failed:', error);
    process.exit(1);
  }
}

// Execute the cleanup
runCleanup();
