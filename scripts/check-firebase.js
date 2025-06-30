// This script checks the Firebase connection and collections
// Run with: node scripts/check-firebase.js

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, getDoc, doc, query, limit } = require('firebase/firestore');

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

/**
 * Check Firebase connection and collections
 */
async function checkFirebase() {
  try {
    console.log("Checking Firebase connection...");
    
    // Check for users collection
    console.log("\nChecking users collection...");
    const usersRef = collection(db, "users");
    const usersQuery = query(usersRef, limit(5));
    const usersSnapshot = await getDocs(usersQuery);
    
    if (usersSnapshot.empty) {
      console.log("No users found");
    } else {
      console.log(`Found ${usersSnapshot.size} users:`);
      usersSnapshot.forEach(doc => {
        console.log(`- ${doc.id}`);
      });
    }
    
    // Check for industry insights
    console.log("\nChecking industryInsights collection...");
    const insightsDoc = await getDoc(doc(db, "industryInsights", "latest"));
    
    if (insightsDoc.exists()) {
      console.log("Industry insights found:");
      const data = insightsDoc.data();
      console.log(`- Market Outlook: ${data.marketOutlook}`);
      console.log(`- Growth Rate: ${data.growthRate}`);
      console.log(`- Top Skills: ${data.topSkills.join(', ')}`);
    } else {
      console.log("No industry insights found");
    }
    
    // Check for test user
    console.log("\nChecking test user data...");
    const testUserDoc = await getDoc(doc(db, "users", "test-user-123"));
    
    if (testUserDoc.exists()) {
      console.log("Test user found");
      
      // Check progress
      const progressDoc = await getDoc(doc(db, "userProgress", "test-user-123"));
      console.log("User progress exists:", progressDoc.exists());
      
      // Check activities
      const activitiesRef = collection(db, "userActivities");
      const activitiesQuery = query(activitiesRef, limit(5));
      const activitiesSnapshot = await getDocs(activitiesQuery);
      console.log(`Found ${activitiesSnapshot.size} activities`);
      
      // Check scores
      const scoresRef = collection(db, "assessmentScores");
      const scoresQuery = query(scoresRef, limit(5));
      const scoresSnapshot = await getDocs(scoresQuery);
      console.log(`Found ${scoresSnapshot.size} scores`);
    } else {
      console.log("Test user not found");
    }
    
    console.log("\nFirebase check complete!");
    process.exit(0);
  } catch (error) {
    console.error("Error checking Firebase:", error);
    process.exit(1);
  }
}

// Run the check
checkFirebase();
