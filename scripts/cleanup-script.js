// cleanup-script.js
// This script cleans up user answers from the UserAnswer collection
// Run with: node scripts/cleanup-script.js

const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

// Initialize Firebase Admin
const serviceAccount = require('../path-to-your-serviceAccountKey.json'); // Update this path
const app = initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

async function cleanupUserAnswers() {
  try {
    console.log('Starting cleanup process...');
    
    // Get all documents from UserAnswer collection
    const snapshot = await db.collection('UserAnswer').get();
    
    if (snapshot.empty) {
      console.log('No user answers found to clean up');
      return;
    }
    
    console.log(`Found ${snapshot.size} user answers to clean up`);
    
    let deletedCount = 0;
    let preservedCount = 0;
    
    // Process each document
    for (const doc of snapshot.docs) {
      const data = doc.data();
      
      // Check if we have feedback data to preserve
      if (data.feedback) {
        // Create a new record in the feedbackArchive collection with just the feedback data
        await db.collection('feedbackArchive').add({
          feedbackId: doc.id,
          userId: data.userId,
          mockIdRef: data.mockIdRef,
          feedback: data.feedback,
          rating: data.rating,
          communicationSkills: data.communicationSkills,
          technicalKnowledge: data.technicalKnowledge,
          problemSolving: data.problemSolving,
          culturalRoleFit: data.culturalRoleFit,
          confidenceClarity: data.confidenceClarity,
          archivedAt: new Date(),
        });
        preservedCount++;
      }
      
      // Delete the original document with questions and answers
      await doc.ref.delete();
      deletedCount++;
      
      // Log progress occasionally
      if (deletedCount % 10 === 0) {
        console.log(`Processed ${deletedCount} documents so far...`);
      }
    }
    
    console.log(`Cleanup completed. Deleted ${deletedCount} documents, preserved feedback for ${preservedCount} documents.`);
  } catch (error) {
    console.error('Error during cleanup:', error);
  }
}

// Execute the cleanup
cleanupUserAnswers()
  .then(() => console.log('Cleanup script completed'))
  .catch(err => console.error('Cleanup script failed:', err));
