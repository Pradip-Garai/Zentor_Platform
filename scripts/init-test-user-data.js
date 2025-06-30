// This script initializes test data in Firebase for testing the dashboard
// Run with: node scripts/init-test-user-data.js

const { initializeApp } = require('firebase/app');
const { getFirestore, doc, setDoc, collection, addDoc, serverTimestamp } = require('firebase/firestore');

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDZsY_AGDO4vEcWtj-z_CXLC8gvjN0CLEA",
  authDomain: "zentor-14b1b.firebaseapp.com",
  projectId: "zentor-14b1b",
  storageBucket: "zentor-14b1b.appspot.com",
  messagingSenderId: "996541155435",
  appId: "1:996541155435:web:990e61c9e894f9d755c92e",
  measurementId: "G-092PG9STN4",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Test user ID - replace with an actual user ID when testing
// When running, you can pass a user ID as an argument: node scripts/init-test-user-data.js USER_ID
const TEST_USER_ID = process.argv[2] || "test-user-123";

/**
 * Create a test user with all required collections
 */
async function createTestUserData() {
  try {
    console.log(`Creating test data for user: ${TEST_USER_ID}`);
    
    // Create user document
    await setDoc(doc(db, "users", TEST_USER_ID), {
      displayName: "Test User",
      email: "testuser@example.com",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    console.log("User document created");
    
    // Create user progress
    await setDoc(doc(db, "userProgress", TEST_USER_ID), {
      resumeCreated: true,
      coverLetterGenerated: true,
      firstAssessmentCompleted: false,
      profileCompleted: false,
      joinedCommunity: true,
      completionRate: 60,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    console.log("User progress created");
    
    // Create user activities
    const activities = [
      { action: "Joined Zentor", timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      { action: "Created Resume", timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
      { action: "Generated Cover Letter", timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
      { action: "Viewed Industry Insights", timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
    ];
    
    for (const activity of activities) {
      await addDoc(collection(db, "userActivities"), {
        userId: TEST_USER_ID,
        action: activity.action,
        timestamp: activity.timestamp
      });
    }
    console.log("User activities created");
    
    // Create assessment scores
    const scores = [
      { score: 65, timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      { score: 72, timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
      { score: 81, timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
    ];
    
    for (const score of scores) {
      await addDoc(collection(db, "assessmentScores"), {
        userId: TEST_USER_ID,
        score: score.score,
        assessmentId: "general-skills-assessment",
        timestamp: score.timestamp
      });
    }
    console.log("Assessment scores created");
    
    // Create industry insights
    await setDoc(doc(db, "industryInsights", "latest"), {
      marketOutlook: "Positive",
      growthRate: 8.2,
      demandLevel: "High",
      topSkills: ["React", "Node.js", "SQL", "Communication"],
      keyTrends: ["Remote Work", "AI Integration", "Upskilling"],
      recommendedSkills: ["TypeScript", "Cloud", "Leadership"],
      salaryRanges: [
        { role: "Software Engineer", min: 600, median: 1200, max: 2000 },
        { role: "Data Analyst", min: 500, median: 1000, max: 1800 },
      ],
      updatedAt: serverTimestamp()
    });
    console.log("Industry insights created");
    
    console.log("All test data created successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error creating test data:", error);
    process.exit(1);
  }
}

// Run the function
createTestUserData();
