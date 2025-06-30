// This script initializes necessary data for the dashboard
// Run with: node scripts/init-dashboard-data.js

const { initializeApp } = require('firebase/app');
const { getFirestore, doc, getDoc, setDoc, serverTimestamp } = require('firebase/firestore');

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
 * Initializes industry insights if they don't exist
 */
async function initializeInsights() {
  try {
    console.log("Checking industry insights...");
    const insightsRef = doc(db, "industryInsights", "latest");
    const insightsDoc = await getDoc(insightsRef);
    
    if (!insightsDoc.exists()) {
      console.log("Creating industry insights...");
      await setDoc(insightsRef, {
        marketOutlook: "Positive",
        growthRate: 8.2,
        demandLevel: "High",
        topSkills: ["React", "Node.js", "SQL", "Communication"],
        keyTrends: ["Remote Work", "AI Integration", "Upskilling"],
        salaryRanges: [
          { role: "Software Engineer", min: 600, median: 1200, max: 2000 },
          { role: "Data Analyst", min: 500, median: 1000, max: 1800 },
        ],
        recommendedSkills: ["TypeScript", "Cloud", "Leadership"],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      console.log("Industry insights created successfully!");
    } else {
      console.log("Industry insights already exist!");
    }
  } catch (error) {
    console.error("Error initializing insights:", error);
  }
}

/**
 * Main function to run all initialization
 */
async function main() {
  try {
    console.log("Starting dashboard data initialization...");
    
    // Initialize industry insights
    await initializeInsights();
    
    console.log("Dashboard data initialization complete!");
    process.exit(0);
  } catch (error) {
    console.error("Error during initialization:", error);
    process.exit(1);
  }
}

// Run the main function
main();
