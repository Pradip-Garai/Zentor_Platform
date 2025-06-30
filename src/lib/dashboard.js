import { getFirestore, doc, getDoc, setDoc, collection, query, where, orderBy, limit, getDocs, addDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

/**
 * Gets dashboard data for a user, returns mock data if not found
 * @param {string} userId - The user's ID
 * @returns {Promise<Object>} The dashboard data
 */
export async function getDashboardData(userId) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  console.log("Fetching dashboard data for user:", userId);
  const db = getFirestore();

  try {
    // Make sure collections exist first
    await ensureDashboardCollections(userId);
    
    // Attempt to get user profile
    const userDoc = await getDoc(doc(db, "users", userId));
    if (!userDoc.exists()) {
      console.warn("User document not found in database, creating it");
      await setDoc(doc(db, "users", userId), {
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    const userData = userDoc.exists() ? userDoc.data() : {};

    // Get progress data
    const progressDoc = await getDoc(doc(db, "userProgress", userId));
    let progress;
    if (progressDoc.exists()) {
      progress = progressDoc.data();
    } else {
      // If no progress exists, create default progress
      progress = {
        resumeCreated: false,
        coverLetterGenerated: false,
        firstAssessmentCompleted: false,
        profileCompleted: false,
        joinedCommunity: false,
        completionRate: 0
      };
      // Save the default progress
      await setDoc(doc(db, "userProgress", userId), {
        ...progress,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }

    // Get user activities
    const activitiesRef = collection(db, "userActivities");
    const activitiesQuery = query(
      activitiesRef,
      where("userId", "==", userId),
      orderBy("timestamp", "desc"),
      limit(5)
    );
    const activitiesSnapshot = await getDocs(activitiesQuery);
    const recentActivity = [];
    activitiesSnapshot.forEach((doc) => {
      const data = doc.data();
      recentActivity.push({
        id: doc.id,
        action: data.action,
        date: data.timestamp?.toDate().toISOString().split('T')[0] || new Date().toISOString().split('T')[0]
      });
    });

    // If no activities, create initial activity
    if (recentActivity.length === 0) {
      const activityData = {
        userId,
        action: "Joined Zentor",
        timestamp: serverTimestamp()
      };
      await addDoc(collection(db, "userActivities"), activityData);
      recentActivity.push({
        action: activityData.action,
        date: new Date().toISOString().split('T')[0]
      });
    }

    // Get assessment scores
    const scoresRef = collection(db, "assessmentScores");
    const scoresQuery = query(
      scoresRef,
      where("userId", "==", userId),
      orderBy("timestamp", "desc"),
      limit(5)
    );
    const scoresSnapshot = await getDocs(scoresQuery);
    const assessmentScores = [];
    scoresSnapshot.forEach((doc) => {
      const data = doc.data();
      assessmentScores.push({
        id: doc.id,
        score: data.score,
        date: data.timestamp?.toDate().toISOString().split('T')[0] || new Date().toISOString().split('T')[0]
      });
    });

    // Get industry insights
    const insightsDoc = await getDoc(doc(db, "industryInsights", "latest"));
    let industryInsights;
    if (insightsDoc.exists()) {
      industryInsights = insightsDoc.data();
    } else {
      // Create default industry insights
      const defaultInsights = {
        marketOutlook: "Positive",
        growthRate: 8.2,
        demandLevel: "High",
        topSkills: ["React", "Node.js", "SQL", "Communication"],
        keyTrends: ["Remote Work", "AI Integration", "Upskilling"],
        salaryRanges: [
          { role: "Software Engineer", min: 600, median: 1200, max: 2000 },
          { role: "Data Analyst", min: 500, median: 1000, max: 1800 },
        ],
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, "industryInsights", "latest"), defaultInsights);
      industryInsights = defaultInsights;
    }

    // Calculate completion rate
    const progressItems = ["resumeCreated", "coverLetterGenerated", "firstAssessmentCompleted", "profileCompleted", "joinedCommunity"];
    const completedItems = progressItems.filter(item => progress[item]).length;
    const completionRate = Math.round((completedItems / progressItems.length) * 100);

    // Calculate analytics
    const activeDays = new Set(recentActivity.map(a => a.date)).size;
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    
    // Simple streak calculation
    if (recentActivity.length > 0 && recentActivity[0].date === today) {
      streak = 1;
      for (let i = 1; i < recentActivity.length; i++) {
        const currentDate = new Date(recentActivity[i-1].date);
        const prevDate = new Date(recentActivity[i].date);
        const diffTime = currentDate - prevDate;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          streak++;
        } else {
          break;
        }
      }
    }

    // Calculate assessment statistics
    const scores = assessmentScores.map(a => a.score);
    const bestScore = scores.length > 0 ? Math.max(...scores) : 0;
    const average = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    // Generate recommendations based on progress
    const recommendations = [];
    if (!progress.profileCompleted) {
      recommendations.push("Complete your profile for personalized job matches.");
    }
    if (!progress.firstAssessmentCompleted) {
      recommendations.push("Take your first assessment to benchmark your skills.");
    }
    if (recommendations.length < 3) {
      recommendations.push("Explore trending industry resources.");
    }

    // Generate feedback message
    let feedback = "Great start! Complete your profile and first assessment to unlock more features.";
    if (progress.profileCompleted && progress.firstAssessmentCompleted) {
      feedback = "You're making great progress! Keep going to unlock more features.";
    } else if (progress.profileCompleted) {
      feedback = "Your profile looks great! Now take your first assessment.";
    } else if (progress.firstAssessmentCompleted) {
      feedback = "Nice work on your assessment! Complete your profile for personalized matches.";
    }

    // Return structured dashboard data
    return {
      userData,
      progressTopics: [
        { label: "Resume Created", completed: progress.resumeCreated },
        { label: "Cover Letter Generated", completed: progress.coverLetterGenerated },
        { label: "First Assessment Completed", completed: progress.firstAssessmentCompleted },
        { label: "Profile Completed", completed: progress.profileCompleted },
        { label: "Joined Community", completed: progress.joinedCommunity },
      ],
      analytics: {
        completionRate,
        activeDays,
        streak,
        feedback,
        recommendations
      },
      assessmentScores: {
        bestScore,
        recentScores: assessmentScores.length > 0 ? assessmentScores : [{ date: "2025-07-01", score: 0 }],
        average,
        attempts: assessmentScores.length,
        goal: 95,
      },
      recentActivity,
      industryInsights
    };
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    throw error;
  }
}

/**
 * Updates a user's progress in the database
 * @param {string} userId - The user's ID
 * @param {Object} progressUpdates - The progress updates
 * @returns {Promise<void>}
 */
export async function updateUserProgress(userId, progressUpdates) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  const progressRef = doc(db, "userProgress", userId);

  try {
    // Get current progress
    const progressDoc = await getDoc(progressRef);
    
    if (progressDoc.exists()) {
      // Update existing progress
      await updateDoc(progressRef, {
        ...progressUpdates,
        updatedAt: serverTimestamp()
      });
    } else {
      // Create new progress document
      await setDoc(progressRef, {
        ...progressUpdates,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    
    // Calculate new completion rate
    const updatedDoc = await getDoc(progressRef);
    const progress = updatedDoc.data();
    const progressItems = ["resumeCreated", "coverLetterGenerated", "firstAssessmentCompleted", "profileCompleted", "joinedCommunity"];
    const completedItems = progressItems.filter(item => progress[item]).length;
    const completionRate = Math.round((completedItems / progressItems.length) * 100);
    
    // Update completionRate
    await updateDoc(progressRef, {
      completionRate
    });
    
    return completionRate;
  } catch (error) {
    console.error("Error updating user progress:", error);
    throw error;
  }
}

/**
 * Records a user activity in the database
 * @param {string} userId - The user's ID
 * @param {string} action - The action description
 * @returns {Promise<string>} The ID of the new activity
 */
export async function recordUserActivity(userId, action) {
  if (!userId || !action) {
    throw new Error("User ID and action are required");
  }

  const db = getFirestore();
  try {
    const docRef = await addDoc(collection(db, "userActivities"), {
      userId,
      action,
      timestamp: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error recording user activity:", error);
    throw error;
  }
}

/**
 * Records an assessment score in the database
 * @param {string} userId - The user's ID
 * @param {number} score - The assessment score
 * @param {string} assessmentId - The assessment ID
 * @returns {Promise<string>} The ID of the new score
 */
export async function recordAssessmentScore(userId, score, assessmentId) {
  if (!userId || score === undefined) {
    throw new Error("User ID and score are required");
  }

  const db = getFirestore();
  try {
    // Record the score
    const docRef = await addDoc(collection(db, "assessmentScores"), {
      userId,
      score,
      assessmentId,
      timestamp: serverTimestamp()
    });
    
    // Update user progress if this is their first assessment
    const progressRef = doc(db, "userProgress", userId);
    const progressDoc = await getDoc(progressRef);
    
    if (!progressDoc.exists() || !progressDoc.data().firstAssessmentCompleted) {
      await updateUserProgress(userId, {
        firstAssessmentCompleted: true
      });
      
      // Also record as an activity
      await recordUserActivity(userId, "Completed first assessment");
    }
    
    return docRef.id;
  } catch (error) {
    console.error("Error recording assessment score:", error);
    throw error;
  }
}

/**
 * Initializes industry insights if they don't exist
 * @returns {Promise<void>}
 */
export async function initializeInsights() {
  const db = getFirestore();
  try {
    const insightsRef = doc(db, "industryInsights", "latest");
    const insightsDoc = await getDoc(insightsRef);
    
    if (!insightsDoc.exists()) {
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
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    console.error("Error initializing insights:", error);
    throw error;
  }
}

/**
 * Ensures all required Firebase collections and documents exist for a user
 * @param {string} userId - The user's ID
 * @returns {Promise<void>}
 */
export async function ensureDashboardCollections(userId) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  
  try {
    console.log("Ensuring collections exist for user:", userId);
    
    // Ensure user document exists
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists()) {
      console.log("Creating user document");
      await setDoc(userRef, {
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    
    // Ensure user progress document exists
    const progressRef = doc(db, "userProgress", userId);
    const progressDoc = await getDoc(progressRef);
    
    if (!progressDoc.exists()) {
      console.log("Creating user progress document");
      await setDoc(progressRef, {
        resumeCreated: false,
        coverLetterGenerated: false,
        firstAssessmentCompleted: false,
        profileCompleted: false,
        joinedCommunity: false,
        completionRate: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    
    // Ensure user has at least one activity
    const activitiesRef = collection(db, "userActivities");
    const activitiesQuery = query(
      activitiesRef,
      where("userId", "==", userId),
      limit(1)
    );
    const activitiesSnapshot = await getDocs(activitiesQuery);
    
    if (activitiesSnapshot.empty) {
      console.log("Creating initial user activity");
      await addDoc(activitiesRef, {
        userId,
        action: "Joined Zentor",
        timestamp: serverTimestamp()
      });
    }
    
    // Ensure industry insights document exists
    await initializeInsights();
    
    console.log("Collections initialized successfully");
  } catch (error) {
    console.error("Error ensuring collections:", error);
    throw error;
  }
}

/**
 * Validates if all required collections and documents exist for a given user
 * @param {string} userId - The user's ID
 * @returns {Promise<Object>} An object with the status of each collection
 */
export async function validateUserCollections(userId) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  const result = {
    userExists: false,
    progressExists: false,
    hasActivities: false,
    hasScores: false,
    insightsExist: false
  };
  
  try {
    // Check user document
    const userDoc = await getDoc(doc(db, "users", userId));
    result.userExists = userDoc.exists();
    
    // Check progress document
    const progressDoc = await getDoc(doc(db, "userProgress", userId));
    result.progressExists = progressDoc.exists();
    
    // Check activities
    const activitiesRef = collection(db, "userActivities");
    const activitiesQuery = query(
      activitiesRef,
      where("userId", "==", userId),
      limit(1)
    );
    const activitiesSnapshot = await getDocs(activitiesQuery);
    result.hasActivities = !activitiesSnapshot.empty;
    
    // Check scores
    const scoresRef = collection(db, "assessmentScores");
    const scoresQuery = query(
      scoresRef,
      where("userId", "==", userId),
      limit(1)
    );
    const scoresSnapshot = await getDocs(scoresQuery);
    result.hasScores = !scoresSnapshot.empty;
    
    // Check industry insights
    const insightsDoc = await getDoc(doc(db, "industryInsights", "latest"));
    result.insightsExist = insightsDoc.exists();
    
    return result;
  } catch (error) {
    console.error("Error validating user collections:", error);
    throw error;
  }
}
