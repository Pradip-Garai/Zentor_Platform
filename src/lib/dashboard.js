import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  addDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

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

    // Get current user info from Auth if available
    const auth = getAuth();
    const currentUser = auth.currentUser;

    if (!userDoc.exists()) {
      console.warn("User document not found in database, creating it");

      // Create user document with name if available
      await setDoc(doc(db, "users", userId), {
        displayName: currentUser ? currentUser.displayName || "User" : "User",
        email: currentUser ? currentUser.email || "" : "",
        photoURL: currentUser ? currentUser.photoURL || null : null,
        isAdmin: false, // Default to non-admin
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      // Update user info if necessary - ensure we have latest data
      const userData = userDoc.data();
      const needsUpdate =
        (currentUser &&
          currentUser.displayName &&
          currentUser.displayName !== userData.displayName) ||
        (currentUser &&
          currentUser.email &&
          currentUser.email !== userData.email) ||
        (currentUser &&
          currentUser.photoURL &&
          currentUser.photoURL !== userData.photoURL);

      if (needsUpdate) {
        await updateDoc(doc(db, "users", userId), {
          displayName: currentUser.displayName || userData.displayName,
          email: currentUser.email || userData.email,
          photoURL: currentUser.photoURL || userData.photoURL,
          updatedAt: serverTimestamp(),
        });
      }
    }

    // Fetch the updated user data
    const updatedUserDoc = await getDoc(doc(db, "users", userId));
    const userData = updatedUserDoc.exists() ? updatedUserDoc.data() : {};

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
        completionRate: 0,
      };
      // Save the default progress
      await setDoc(doc(db, "userProgress", userId), {
        ...progress,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // Get user activities
    const activitiesRef = collection(db, "userActivities");
    const activitiesQuery = query(
      activitiesRef,
      where("userId", "==", userId),
      orderBy("timestamp", "desc"),
      limit(10)
    );
    const activitiesSnapshot = await getDocs(activitiesQuery);
    const recentActivity = [];
    activitiesSnapshot.forEach((doc) => {
      const data = doc.data();
      recentActivity.push({
        id: doc.id,
        action: data.action,
        category: data.category || "general",
        date:
          data.timestamp?.toDate().toISOString().split("T")[0] ||
          new Date().toISOString().split("T")[0],
        time:
          data.timestamp?.toDate().toLocaleTimeString() ||
          new Date().toLocaleTimeString(),
      });
    });

    // If no activities, create initial activity
    if (recentActivity.length === 0) {
      const activityData = {
        userId,
        action: "Joined Zentor",
        category: "general",
        timestamp: serverTimestamp(),
      };
      await addDoc(collection(db, "userActivities"), activityData);
      recentActivity.push({
        action: activityData.action,
        category: "general",
        date: new Date().toISOString().split("T")[0],
        time: new Date().toLocaleTimeString(),
      });
    }

    // Get assessment scores with enhanced details
    const assessmentStats = await safeFirebaseOperation(
      () => getDetailedAssessmentStats(userId),
      "getDetailedAssessmentStats",
      {
        overall: {
          totalAttempts: 0,
          bestScore: 0,
          average: 0,
          recentScores: [],
        },
        byAssessment: [],
      }
    );

    // Get user learning progress
    const learningProgress = await safeFirebaseOperation(
      () => getUserLearningProgress(userId),
      "getUserLearningProgress",
      {
        items: [],
        totalCourses: 0,
        completedCourses: 0,
        inProgressCourses: 0,
        averageProgress: 0,
        recentCourses: [],
      }
    );

    // Get engagement metrics
    const engagementMetrics = await safeFirebaseOperation(
      () => getUserEngagementMetrics(userId),
      "getUserEngagementMetrics",
      {
        totalDaysActive: 0,
        daysActiveLastWeek: 0,
        daysActiveLastMonth: 0,
        currentStreak: 0,
        lastActive: null,
        totalActivities: 0,
      }
    );

    // Get industry insights
    const insightsDoc = await safeFirebaseOperation(
      () => getDoc(doc(db, "industryInsights", "latest")),
      "getIndustryInsights",
      null
    );

    let industryInsights;
    if (insightsDoc && insightsDoc.exists()) {
      industryInsights = insightsDoc.data();
    } else {
      // Create real industry insights in the database
      const realInsights = {
        marketOutlook: "Positive",
        growthRate: 8.2,
        demandLevel: "High",
        topSkills: ["React", "Node.js", "SQL", "Communication"],
        keyTrends: ["Remote Work", "AI Integration", "Upskilling"],
        salaryRanges: [
          { role: "Software Engineer", min: 600, median: 1200, max: 2000 },
          { role: "Data Analyst", min: 500, median: 1000, max: 1800 },
        ],
        lastUpdated: new Date().toISOString(),
        nextUpdate: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ).toISOString(),
        updatedAt: serverTimestamp(),
        recommendedSkills: ["TypeScript", "Cloud", "Docker", "CI/CD", "React"],
      };

      // Always create the insights document if it doesn't exist
      try {
        await setDoc(doc(db, "industryInsights", "latest"), realInsights);
        console.log("Created industry insights document in Firebase");
        industryInsights = realInsights;
      } catch (insightError) {
        console.error("Error creating industry insights:", insightError);
        throw new Error("Failed to initialize industry insights");
      }
    }

    // Calculate completion rate
    const progressItems = [
      "resumeCreated",
      "coverLetterGenerated",
      "firstAssessmentCompleted",
      "profileCompleted",
      "joinedCommunity",
    ];
    const completedItems = progressItems.filter(
      (item) => progress[item]
    ).length;
    const completionRate = Math.round(
      (completedItems / progressItems.length) * 100
    );

    // Generate a learning path based on user activities and progress
    const learningPath = [];

    if (!progress.profileCompleted) {
      learningPath.push({
        id: "complete-profile",
        title: "Complete Your Profile",
        description:
          "Add your skills and experience to get personalized recommendations.",
        status: "pending",
        priority: 1,
      });
    }

    if (!progress.resumeCreated) {
      learningPath.push({
        id: "create-resume",
        title: "Create Your Resume",
        description:
          "Build a professional resume that stands out to employers.",
        status: "pending",
        priority: progress.profileCompleted ? 1 : 2,
      });
    }

    if (!progress.firstAssessmentCompleted) {
      learningPath.push({
        id: "take-assessment",
        title: "Take Your First Assessment",
        description:
          "Benchmark your skills and identify areas for improvement.",
        status: "pending",
        priority: progress.profileCompleted && progress.resumeCreated ? 1 : 3,
      });
    }

    if (!progress.coverLetterGenerated && progress.resumeCreated) {
      learningPath.push({
        id: "generate-cover-letter",
        title: "Generate a Cover Letter",
        description:
          "Create a personalized cover letter for your job applications.",
        status: "pending",
        priority: 2,
      });
    }

    // Add recommended courses based on skills gap
    const userSkills = userData.skills || [];
    const topIndustrySkills = industryInsights.topSkills || [];

    // Ensure userSkills is an array
    const userSkillsArray = Array.isArray(userSkills)
      ? userSkills
      : typeof userSkills === "string"
      ? [userSkills]
      : [];

    // Find skills gap
    const skillsGap = topIndustrySkills.filter(
      (skill) =>
        !userSkillsArray.some(
          (userSkill) =>
            typeof userSkill === "string" &&
            userSkill.toLowerCase().includes(skill.toLowerCase())
        )
    );

    if (skillsGap.length > 0) {
      skillsGap.slice(0, 3).forEach((skill, index) => {
        learningPath.push({
          id: `learn-${skill.toLowerCase().replace(/\s+/g, "-")}`,
          title: `Learn ${skill}`,
          description: `This in-demand skill will boost your employability.`,
          status: "recommended",
          priority: 3 + index,
        });
      });
    }

    // Sort by priority
    learningPath.sort((a, b) => a.priority - b.priority);

    // Generate personalized feedback message
    let feedback =
      "Great start! Complete your profile and first assessment to unlock more features.";

    if (
      progress.profileCompleted &&
      progress.resumeCreated &&
      progress.firstAssessmentCompleted
    ) {
      if (assessmentStats.overall.bestScore >= 80) {
        feedback =
          "Excellent work! Your assessment scores are impressive. Keep up the good work!";
      } else {
        feedback =
          "You're making good progress! Consider reviewing areas where your assessment scores could improve.";
      }
    } else if (progress.profileCompleted && progress.resumeCreated) {
      feedback =
        "Your profile and resume look great! Now take an assessment to benchmark your skills.";
    } else if (progress.profileCompleted) {
      feedback =
        "Your profile looks great! Now create a resume to showcase your skills.";
    } else if (progress.resumeCreated) {
      feedback =
        "Nice work on your resume! Complete your profile for personalized job matches.";
    }

    // Add streak-based feedback
    if (engagementMetrics.currentStreak >= 7) {
      feedback = `Impressive ${engagementMetrics.currentStreak}-day streak! ${feedback}`;
    } else if (engagementMetrics.currentStreak >= 3) {
      feedback = `Great ${engagementMetrics.currentStreak}-day streak! ${feedback}`;
    }

    // Generate smart recommendations based on user activity and industry trends
    const recommendations = [];

    if (!progress.profileCompleted) {
      recommendations.push(
        "Complete your profile for personalized job matches"
      );
    }

    if (!progress.firstAssessmentCompleted) {
      recommendations.push(
        "Take your first assessment to benchmark your skills"
      );
    }

    if (skillsGap.length > 0) {
      recommendations.push(`Learn ${skillsGap[0]} - a highly in-demand skill`);
    }

    if (
      assessmentStats.overall.bestScore < 70 &&
      assessmentStats.overall.attempts > 0
    ) {
      recommendations.push("Practice more assessments to improve your scores");
    }

    if (engagementMetrics.daysActiveLastWeek < 3) {
      recommendations.push(
        "Visit daily to build your streak and accelerate your progress"
      );
    }

    // Add industry-specific recommendations
    if (industryInsights.keyTrends && industryInsights.keyTrends.length > 0) {
      recommendations.push(
        `Learn about ${industryInsights.keyTrends[0]} - a key industry trend`
      );
    }

    // Ensure we have at least 3 recommendations
    if (recommendations.length < 3) {
      recommendations.push("Explore trending industry resources");
    }

    // Process learning progress based on its format
    let learningCompletion;
    if (
      learningProgress &&
      typeof learningProgress === "object" &&
      !Array.isArray(learningProgress)
    ) {
      // Already in the correct format (object with properties)
      learningCompletion = learningProgress;
    } else {
      // Legacy format (array of course objects) or empty
      const progressItems = Array.isArray(learningProgress)
        ? learningProgress
        : [];
      learningCompletion = {
        totalCourses: progressItems.length,
        completedCourses: progressItems.filter((course) => course.completed)
          .length,
        inProgressCourses: progressItems.filter(
          (course) => !course.completed && course.progressPercentage > 0
        ).length,
        averageProgress:
          progressItems.length > 0
            ? Math.round(
                progressItems.reduce(
                  (sum, course) => sum + (course.progressPercentage || 0),
                  0
                ) / progressItems.length
              )
            : 0,
        recentCourses: progressItems.slice(0, 3),
        items: progressItems,
      };
    }

    // Return structured dashboard data with enhanced metrics
    return {
      userData,
      progressTopics: [
        { label: "Resume Created", completed: progress.resumeCreated },
        {
          label: "Cover Letter Generated",
          completed: progress.coverLetterGenerated,
        },
        {
          label: "First Assessment Completed",
          completed: progress.firstAssessmentCompleted,
        },
        { label: "Profile Completed", completed: progress.profileCompleted },
        { label: "Joined Community", completed: progress.joinedCommunity },
      ],
      analytics: {
        completionRate,
        activeDays: engagementMetrics.totalDaysActive,
        daysActiveLastWeek: engagementMetrics.daysActiveLastWeek,
        daysActiveLastMonth: engagementMetrics.daysActiveLastMonth,
        streak: engagementMetrics.currentStreak,
        totalActivities: engagementMetrics.totalActivities,
        lastActive: engagementMetrics.lastActive,
        feedback,
        recommendations,
        learningPath,
      },
      assessmentScores: {
        bestScore: assessmentStats.overall.bestScore,
        recentScores:
          assessmentStats.overall.recentScores.length > 0
            ? assessmentStats.overall.recentScores.map((score) => ({
                date: score.timestamp.split("T")[0],
                score: score.score,
              }))
            : [{ date: "2025-07-01", score: 0 }],
        average: assessmentStats.overall.average,
        attempts: assessmentStats.overall.totalAttempts,
        goal: 95,
        detailedStats: assessmentStats.byAssessment,
      },
      learningProgress: learningCompletion,
      recentActivity,
      industryInsights,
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
 * @param {boolean} recordActivity - Whether to record activity for progress updates
 * @returns {Promise<number>} - The new completion rate percentage
 */
export async function updateUserProgress(
  userId,
  progressUpdates,
  recordActivity = true
) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  const progressRef = doc(db, "userProgress", userId);

  try {
    // Get current progress
    const progressDoc = await getDoc(progressRef);
    const oldProgress = progressDoc.exists() ? progressDoc.data() : {};

    // Get current user info from Auth if available
    const auth = getAuth();
    const currentUser = auth.currentUser;

    // Prepare user info to include with progress updates
    const userInfo = {
      userDisplayName:
        currentUser?.displayName || oldProgress.userDisplayName || "User",
      userEmail: currentUser?.email || oldProgress.userEmail || "",
      userPhotoURL: currentUser?.photoURL || oldProgress.userPhotoURL || null,
    };

    if (progressDoc.exists()) {
      // Update existing progress with user info
      await updateDoc(progressRef, {
        ...progressUpdates,
        ...userInfo, // Include user info in every update
        updatedAt: serverTimestamp(),
      });
    } else {
      // Create new progress document with user info
      await setDoc(progressRef, {
        resumeCreated: false,
        coverLetterGenerated: false,
        firstAssessmentCompleted: false,
        profileCompleted: false,
        joinedCommunity: false,
        ...progressUpdates,
        ...userInfo, // Include user info
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // Calculate new completion rate
    const updatedDoc = await getDoc(progressRef);
    const progress = updatedDoc.data();
    const progressItems = [
      "resumeCreated",
      "coverLetterGenerated",
      "firstAssessmentCompleted",
      "profileCompleted",
      "joinedCommunity",
    ];
    const completedItems = progressItems.filter(
      (item) => progress[item]
    ).length;
    const completionRate = Math.round(
      (completedItems / progressItems.length) * 100
    );

    // Update completionRate
    await updateDoc(progressRef, {
      completionRate,
    });

    // Record activities for newly completed items
    if (recordActivity) {
      for (const [key, value] of Object.entries(progressUpdates)) {
        if (value === true && (!oldProgress || oldProgress[key] !== true)) {
          let activityText = "";
          let category = "progress";

          switch (key) {
            case "resumeCreated":
              activityText = "Created a resume";
              category = "resume";
              break;
            case "coverLetterGenerated":
              activityText = "Generated a cover letter";
              category = "cover-letter";
              break;
            case "firstAssessmentCompleted":
              activityText = "Completed first assessment";
              category = "assessment";
              break;
            case "profileCompleted":
              activityText = "Completed profile information";
              category = "profile";
              break;
            case "joinedCommunity":
              activityText = "Joined the community";
              category = "community";
              break;
            default:
              activityText = `Updated progress: ${key}`;
          }

          await recordUserActivity(userId, activityText, category);

          // Also update user document with timestamp for this milestone
          try {
            const userRef = doc(db, "users", userId);
            await updateDoc(userRef, {
              [`milestones.${key}`]: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (userUpdateError) {
            console.error(
              `Error updating user milestones for ${key}:`,
              userUpdateError
            );
            // Non-blocking error, continue execution
          }
        }
      }
    }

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
 * @param {string} category - The category of the action (optional)
 * @returns {Promise<string>} The ID of the new activity
 */
export async function recordUserActivity(userId, action, category = "general") {
  if (!userId || !action) {
    throw new Error("User ID and action are required");
  }

  const db = getFirestore();
  try {
    const docRef = await addDoc(collection(db, "userActivities"), {
      userId,
      action,
      category,
      timestamp: serverTimestamp(),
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
      timestamp: serverTimestamp(),
    });

    // Always update user progress to mark first assessment completed
    // This ensures the progress indicator is updated correctly
    const progressRef = doc(db, "userProgress", userId);
    const progressDoc = await getDoc(progressRef);

    await safeFirebaseOperation(async () => {
      // Update user progress to mark assessment as completed
      await updateUserProgress(
        userId,
        {
          firstAssessmentCompleted: true,
        },
        false
      ); // Set recordActivity to false to avoid duplicate activity records

      // Record milestone timestamp if it doesn't exist
      if (
        progressDoc.exists() &&
        !progressDoc.data().firstAssessmentCompletedAt
      ) {
        await updateDoc(progressRef, {
          firstAssessmentCompletedAt: serverTimestamp(),
        });
      }
    }, "updateFirstAssessmentCompleted");

    // Record activity if this is their first assessment
    if (!progressDoc.exists() || !progressDoc.data().firstAssessmentCompleted) {
      await safeFirebaseOperation(
        () =>
          recordUserActivity(
            userId,
            "Completed first assessment",
            "assessment"
          ),
        "recordFirstAssessmentActivity"
      );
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
        updatedAt: serverTimestamp(),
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

    // Get current user info from Auth if possible
    const auth = getAuth();
    const currentUser = auth.currentUser;
    const userInfo = currentUser
      ? {
          displayName: currentUser.displayName || "User",
          email: currentUser.email || "",
          photoURL: currentUser.photoURL || null,
        }
      : null;

    // Ensure user document exists
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      console.log("Creating user document");
      await setDoc(userRef, {
        ...userInfo,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (userInfo) {
      // Update user info if needed
      const userData = userDoc.data();
      const needsUpdate =
        (userInfo.displayName &&
          userInfo.displayName !== userData.displayName) ||
        (userInfo.email && userInfo.email !== userData.email) ||
        (userInfo.photoURL && userInfo.photoURL !== userData.photoURL);

      if (needsUpdate) {
        await updateDoc(userRef, {
          displayName: userInfo.displayName || userData.displayName,
          email: userInfo.email || userData.email,
          photoURL: userInfo.photoURL || userData.photoURL,
          updatedAt: serverTimestamp(),
        });
      }
    }

    // Ensure user progress document exists and has user info
    const progressRef = doc(db, "userProgress", userId);
    const progressDoc = await getDoc(progressRef);

    // Try to get the most up-to-date user info either from Auth or the users collection
    let bestUserInfo = userInfo;
    if (!bestUserInfo) {
      const refreshedUserDoc = await getDoc(userRef);
      if (refreshedUserDoc.exists()) {
        const userData = refreshedUserDoc.data();
        bestUserInfo = {
          displayName: userData.displayName || "User",
          email: userData.email || "",
          photoURL: userData.photoURL || null,
        };
      }
    }

    if (!progressDoc.exists()) {
      console.log("Creating user progress document");
      await setDoc(progressRef, {
        resumeCreated: false,
        coverLetterGenerated: false,
        firstAssessmentCompleted: false,
        profileCompleted: false,
        joinedCommunity: false,
        completionRate: 0,
        userDisplayName: bestUserInfo?.displayName || "User",
        userEmail: bestUserInfo?.email || "",
        userPhotoURL: userInfo?.photoURL || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      // Update user info in existing progress document if it's missing
      const progressData = progressDoc.data();
      if (!progressData.userDisplayName || !progressData.userEmail) {
        console.log("Updating user info in progress document");
        await updateDoc(progressRef, {
          userDisplayName:
            userInfo?.displayName || progressData.userDisplayName || "User",
          userEmail: userInfo?.email || progressData.userEmail || "",
          userPhotoURL: userInfo?.photoURL || progressData.userPhotoURL || null,
          updatedAt: serverTimestamp(),
        });
      }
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
        timestamp: serverTimestamp(),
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
    insightsExist: false,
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

/**
 * Updates a user's skills in the database
 * @param {string} userId - The user's ID
 * @param {Array} skills - Array of skills the user has
 * @returns {Promise<void>}
 */
export async function updateUserSkills(userId, skills) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  const userRef = doc(db, "users", userId);

  try {
    // Get current user data
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      // Update existing user document
      await updateDoc(userRef, {
        skills,
        updatedAt: serverTimestamp(),
      });
    } else {
      // Create new user document if it doesn't exist
      await setDoc(userRef, {
        skills,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // Record activity
    await recordUserActivity(userId, "Updated skills profile");

    return true;
  } catch (error) {
    console.error("Error updating user skills:", error);
    throw error;
  }
}

/**
 * Records user's learning progress for courses/topics
 * @param {string} userId - The user's ID
 * @param {string} courseId - The course or topic ID
 * @param {number} progressPercentage - Progress percentage (0-100)
 * @param {boolean} completed - Whether the course is completed
 * @param {string} courseName - The name of the course (optional)
 * @returns {Promise<string>} - The ID of the progress record
 */
export async function recordLearningProgress(
  userId,
  courseId,
  progressPercentage,
  completed = false,
  courseName = null
) {
  if (!userId || !courseId) {
    throw new Error("User ID and course ID are required");
  }

  const db = getFirestore();
  try {
    // Check if progress record exists
    const learningRef = collection(db, "learningProgress");
    const q = query(
      learningRef,
      where("userId", "==", userId),
      where("courseId", "==", courseId),
      limit(1)
    );
    const snapshot = await getDocs(q);

    let recordId;
    let isNewCompletion = false;

    if (!snapshot.empty) {
      // Update existing record
      const docRef = snapshot.docs[0].ref;
      const existingData = snapshot.docs[0].data();

      // Check if this is a new completion
      if (completed && !existingData.completed) {
        isNewCompletion = true;
      }

      await updateDoc(docRef, {
        progressPercentage,
        completed,
        courseName: courseName || existingData.courseName || courseId,
        updatedAt: serverTimestamp(),
      });

      // If completed for the first time, record as activity
      if (isNewCompletion) {
        await recordUserActivity(
          userId,
          `Completed course: ${
            courseName || existingData.courseName || courseId
          }`,
          "learning"
        );
      }

      recordId = snapshot.docs[0].id;
    } else {
      // Create new record
      const docRef = await addDoc(learningRef, {
        userId,
        courseId,
        courseName: courseName || courseId,
        progressPercentage,
        completed,
        startedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Record as activity
      await recordUserActivity(
        userId,
        `Started course: ${courseName || courseId}`,
        "learning"
      );

      recordId = docRef.id;

      // If completed immediately, mark as new completion
      if (completed) {
        isNewCompletion = true;
        await recordUserActivity(
          userId,
          `Completed course: ${courseName || courseId}`,
          "learning"
        );
      }
    }

    // If the course is completed, update the assessment completion status
    // This ensures the progress bar updates appropriately
    if (isNewCompletion || completed) {
      await safeFirebaseOperation(async () => {
        // Always mark firstAssessmentCompleted as true when any course is completed
        await updateUserProgress(userId, {
          firstAssessmentCompleted: true,
        });

        // Log course completion as an assessment completion
        console.log(
          `Course completion counted as assessment: ${
            courseName || courseId
          } by user ${userId}`
        );

        // Also record a score for this course completion if it doesn't already have one
        const scoresRef = collection(db, "assessmentScores");
        const scoreQuery = query(
          scoresRef,
          where("userId", "==", userId),
          where("assessmentId", "==", courseId),
          limit(1)
        );
        const scoreSnapshot = await getDocs(scoreQuery);

        // Only create score if one doesn't exist for this course
        if (scoreSnapshot.empty) {
          // Calculate a score based on progress percentage (100% = 100 score)
          const calculatedScore = completed
            ? 100
            : Math.min(100, progressPercentage);
          await addDoc(scoresRef, {
            userId,
            score: calculatedScore,
            assessmentId: courseId,
            courseName: courseName || courseId,
            isFromCourse: true, // Mark that this score came from a course completion
            timestamp: serverTimestamp(),
          });
          console.log(
            `Created assessment score for course: ${
              courseName || courseId
            }, score: ${calculatedScore}`
          );
        }
      }, "updateAssessmentFromCourse");
    }

    return recordId;
  } catch (error) {
    console.error("Error recording learning progress:", error);
    throw error;
  }
}

/**
 * Gets user's learning progress across all courses
 * @param {string} userId - The user's ID
 * @returns {Promise<Object>} - Object with learning progress data
 */
export async function getUserLearningProgress(userId) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  try {
    const learningRef = collection(db, "learningProgress");
    const q = query(
      learningRef,
      where("userId", "==", userId),
      orderBy("updatedAt", "desc")
    );

    // Check if we can avoid using the complex index by using a simpler query first
    let snapshot;
    try {
      snapshot = await getDocs(q);
    } catch (error) {
      // If the index error occurs, try a simpler query without orderBy
      console.warn("Index error, falling back to simpler query");
      const simpleQuery = query(learningRef, where("userId", "==", userId));
      snapshot = await getDocs(simpleQuery);
    }

    const progressItems = [];
    snapshot.forEach((doc) => {
      progressItems.push({
        id: doc.id,
        ...doc.data(),
        updatedAt:
          doc.data().updatedAt?.toDate().toISOString() ||
          new Date().toISOString(),
      });
    });

    // Transform array into the expected object structure
    return {
      items: progressItems,
      totalCourses: progressItems.length,
      completedCourses: progressItems.filter(
        (item) => item.status === "completed" || item.completed
      ).length,
      inProgressCourses: progressItems.filter(
        (item) =>
          item.status === "in-progress" ||
          (!item.completed &&
            (item.progress > 0 || item.progressPercentage > 0))
      ).length,
      averageProgress: calculateAverageProgress(progressItems),
      recentCourses: progressItems.slice(0, 3).map((item) => ({
        title: item.courseName || item.title || "Unnamed Course",
        courseId:
          item.courseId ||
          item.id ||
          `course-${Math.random().toString(36).substr(2, 9)}`,
        progress: item.progress || item.progressPercentage || 0,
        completed: item.completed || item.status === "completed" || false,
        progressPercentage: item.progressPercentage || item.progress || 0,
        lastAccessed:
          item.updatedAt || item.lastAccessed || new Date().toISOString(),
      })),
    };
  } catch (error) {
    console.error("Error getting learning progress:", error);

    // Return a default structure to prevent errors
    return {
      items: [],
      totalCourses: 0,
      completedCourses: 0,
      inProgressCourses: 0,
      averageProgress: 0,
      recentCourses: [],
    };
  }
}

/**
 * Calculate average progress across all courses
 * @param {Array} progressItems - Array of learning progress items
 * @returns {number} - Average progress (0-100)
 */
function calculateAverageProgress(progressItems) {
  if (!progressItems || progressItems.length === 0) return 0;

  const totalProgress = progressItems.reduce((sum, item) => {
    // Try different property names for progress
    const progressValue =
      typeof item.progress === "number"
        ? item.progress
        : typeof item.progressPercentage === "number"
        ? item.progressPercentage
        : 0;

    return sum + progressValue;
  }, 0);

  return Math.round(totalProgress / progressItems.length);
}

/**
 * Gets detailed assessment statistics for a user
 * @param {string} userId - The user's ID
 * @returns {Promise<Object>} - Assessment statistics
 */
export async function getDetailedAssessmentStats(userId) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  try {
    const scoresRef = collection(db, "assessmentScores");
    const q = query(
      scoresRef,
      where("userId", "==", userId),
      orderBy("timestamp", "desc")
    );
    const snapshot = await getDocs(q);

    const scores = [];
    const assessmentMap = new Map(); // For grouping by assessment

    snapshot.forEach((doc) => {
      const data = doc.data();
      const score = {
        id: doc.id,
        score: data.score,
        assessmentId: data.assessmentId,
        timestamp:
          data.timestamp?.toDate().toISOString() || new Date().toISOString(),
      };

      scores.push(score);

      // Group by assessment
      if (!assessmentMap.has(data.assessmentId)) {
        assessmentMap.set(data.assessmentId, []);
      }
      assessmentMap.get(data.assessmentId).push(score);
    });

    // Calculate statistics for each assessment
    const assessmentStats = [];
    assessmentMap.forEach((assessmentScores, assessmentId) => {
      const scoreValues = assessmentScores.map((s) => s.score);
      assessmentStats.push({
        assessmentId,
        attempts: assessmentScores.length,
        bestScore: Math.max(...scoreValues),
        average: Math.round(
          scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length
        ),
        recentScore: assessmentScores[0].score,
        lastAttempt: assessmentScores[0].timestamp,
      });
    });

    // Calculate overall statistics
    const allScores = scores.map((s) => s.score);
    const overallStats = {
      totalAttempts: scores.length,
      uniqueAssessments: assessmentMap.size,
      bestScore: allScores.length ? Math.max(...allScores) : 0,
      average: allScores.length
        ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
        : 0,
      recentScores: scores.slice(0, 10),
    };

    return {
      overall: overallStats,
      byAssessment: assessmentStats,
    };
  } catch (error) {
    console.error("Error getting assessment statistics:", error);
    throw error;
  }
}

/**
 * Gets user engagement metrics
 * @param {string} userId - The user's ID
 * @returns {Promise<Object>} - Engagement metrics
 */
export async function getUserEngagementMetrics(userId) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  try {
    // Get all user activities
    const activitiesRef = collection(db, "userActivities");
    const q = query(
      activitiesRef,
      where("userId", "==", userId),
      orderBy("timestamp", "desc")
    );
    const snapshot = await getDocs(q);

    const activities = [];
    snapshot.forEach((doc) => {
      activities.push({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate() || new Date(),
      });
    });

    // Calculate engagement metrics
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;
    const sevenDaysAgo = new Date(now - 7 * oneDay);
    const thirtyDaysAgo = new Date(now - 30 * oneDay);

    // Activity dates set for unique days
    const activityDates = new Set(
      activities.map((a) => a.timestamp.toISOString().split("T")[0])
    );

    // Recent activity dates set
    const recentActivityDates = new Set(
      activities
        .filter((a) => a.timestamp >= sevenDaysAgo)
        .map((a) => a.timestamp.toISOString().split("T")[0])
    );

    // Monthly activity dates set
    const monthlyActivityDates = new Set(
      activities
        .filter((a) => a.timestamp >= thirtyDaysAgo)
        .map((a) => a.timestamp.toISOString().split("T")[0])
    );

    // Calculate streak
    const sortedDates = Array.from(activityDates).sort().reverse();
    let currentStreak = 0;

    // Check if user is active today
    const today = now.toISOString().split("T")[0];
    const isActiveToday = sortedDates[0] === today;

    if (isActiveToday) {
      currentStreak = 1;
      for (let i = 1; i < sortedDates.length; i++) {
        // Calculate date difference
        const currentDate = new Date(sortedDates[i - 1]);
        const prevDate = new Date(sortedDates[i]);
        const diffTime = currentDate - prevDate;
        const diffDays = Math.round(diffTime / oneDay);

        if (diffDays === 1) {
          currentStreak++;
        } else {
          break;
        }
      }
    }

    return {
      totalDaysActive: activityDates.size,
      daysActiveLastWeek: recentActivityDates.size,
      daysActiveLastMonth: monthlyActivityDates.size,
      currentStreak,
      lastActive:
        activities.length > 0 ? activities[0].timestamp.toISOString() : null,
      totalActivities: activities.length,
    };
  } catch (error) {
    console.error("Error getting user engagement metrics:", error);
    throw error;
  }
}

/**
 * Safely execute a Firebase operation with error handling
 * @param {Function} operation - The Firebase operation to execute
 * @param {string} operationName - The name of the operation for logging
 * @param {any} defaultValue - Default value to return if operation fails
 * @returns {Promise<any>} - Result of the operation or default value
 */
export async function safeFirebaseOperation(
  operation,
  operationName,
  defaultValue = null
) {
  try {
    return await operation();
  } catch (error) {
    console.error(`Error in Firebase operation '${operationName}':`, error);

    // Check for specific Firebase errors
    if (error.code) {
      if (error.code === "permission-denied") {
        console.warn("Firebase permission denied. Check security rules.");
      } else if (error.code === "unavailable") {
        console.warn(
          "Firebase service is currently unavailable. Check your internet connection."
        );
      } else if (error.code === "resource-exhausted") {
        console.warn("Firebase quota exceeded. Check your billing plan.");
      } else if (error.code === "not-found") {
        console.warn("Requested document or collection not found in Firebase.");
      }
    }

    // Check for index errors
    if (error.message && error.message.includes("index")) {
      console.warn("Firebase index error. You may need to create an index.");
    }

    return defaultValue;
  }
}

/**
 * Updates the user's progress for resume creation
 * @param {string} userId - The user's ID
 * @param {boolean} completed - Whether the resume has been created
 * @returns {Promise<number>} - The new completion rate percentage
 */
export async function updateResumeProgress(userId, completed = true) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  return await updateUserProgress(userId, { resumeCreated: completed });
}

/**
 * Updates the user's progress for cover letter generation
 * @param {string} userId - The user's ID
 * @param {boolean} completed - Whether the cover letter has been generated
 * @returns {Promise<number>} - The new completion rate percentage
 */
export async function updateCoverLetterProgress(userId, completed = true) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  return await updateUserProgress(userId, { coverLetterGenerated: completed });
}

/**
 * Updates the user's progress for profile completion
 * @param {string} userId - The user's ID
 * @param {boolean} completed - Whether the profile has been completed
 * @returns {Promise<number>} - The new completion rate percentage
 */
export async function updateProfileProgress(userId, completed = true) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  return await updateUserProgress(userId, { profileCompleted: completed });
}

/**
 * Updates the user's progress for community join
 * @param {string} userId - The user's ID
 * @param {boolean} completed - Whether the user has joined the community
 * @returns {Promise<number>} - The new completion rate percentage
 */
export async function updateCommunityProgress(userId, completed = true) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  return await updateUserProgress(userId, { joinedCommunity: completed });
}

/**
 * Updates the user's profile information
 * @param {string} userId - The user's ID
 * @param {Object} profileData - Profile data to update
 * @returns {Promise<Object>} - Updated user data
 */
export async function updateUserProfile(userId, profileData) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  const userRef = doc(db, "users", userId);

  try {
    // Get current user data first
    const userDoc = await getDoc(userRef);

    // Ensure we don't lose any existing fields
    if (userDoc.exists()) {
      const userData = userDoc.data();
      await updateDoc(userRef, {
        ...profileData,
        // Make sure these fields are never removed
        displayName: profileData.displayName || userData.displayName,
        email: profileData.email || userData.email,
        photoURL: profileData.photoURL || userData.photoURL,
        updatedAt: serverTimestamp(),
      });
    } else {
      // Create new user document
      await setDoc(userRef, {
        ...profileData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // Check if profile can be marked as completed
    const essentialFields = ["displayName", "email", "skills"];
    const updatedDoc = await getDoc(userRef);
    const userData = updatedDoc.data();

    // Check if essential fields are present
    const hasEssentialFields = essentialFields.every((field) => {
      if (field === "skills") {
        return (
          userData.skills &&
          ((Array.isArray(userData.skills) && userData.skills.length > 0) ||
            (typeof userData.skills === "string" &&
              userData.skills.trim() !== ""))
        );
      }
      return userData[field] && userData[field].toString().trim() !== "";
    });

    // Update profile completion status if needed
    if (hasEssentialFields) {
      await updateProfileProgress(userId, true);

      // Also record an activity for profile completion
      await safeFirebaseOperation(
        () => recordUserActivity(userId, "Completed profile information"),
        "recordProfileCompletion"
      );
    }

    return userData;
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
}

/**
 * Get all users' progress data (for admin use only)
 * @returns {Promise<Array>} Array of users with their progress data
 */
export async function getAllUsersProgress() {
  const db = getFirestore();

  try {
    // Get all users
    const usersRef = collection(db, "users");
    const usersSnapshot = await getDocs(usersRef);

    const usersData = [];

    // For each user, get their progress
    for (const userDoc of usersSnapshot.docs) {
      const userId = userDoc.id;
      const userData = userDoc.data();

      // Get progress data
      const progressRef = doc(db, "userProgress", userId);
      const progressDoc = await getDoc(progressRef);
      const progress = progressDoc.exists() ? progressDoc.data() : null;

      // Convert timestamp objects to ISO strings for serialization
      const milestones = userData.milestones || {};
      const formattedMilestones = {};

      // Format milestone timestamps
      Object.keys(milestones).forEach((key) => {
        if (milestones[key] && typeof milestones[key].toDate === "function") {
          formattedMilestones[key] = milestones[key].toDate().toISOString();
        } else {
          formattedMilestones[key] = null;
        }
      });

      // Get user display name with fallbacks
      const displayName =
        // First try to get from progress document
        (progress && progress.userDisplayName) ||
        // Then try from user document
        userData.displayName ||
        // Default to Unknown User
        "Unknown User";

      // Get user email with fallbacks
      const email = (progress && progress.userEmail) || userData.email || "";

      // Get user photo URL with fallbacks
      const photoURL =
        (progress && progress.userPhotoURL) || userData.photoURL || null;

      // Add user with progress to results
      usersData.push({
        userId,
        displayName,
        email,
        photoURL,
        progress: progress || {
          resumeCreated: false,
          coverLetterGenerated: false,
          firstAssessmentCompleted: false,
          profileCompleted: false,
          joinedCommunity: false,
          completionRate: 0,
        },
        milestones: formattedMilestones,
        lastActive: userData.updatedAt
          ? userData.updatedAt.toDate().toISOString()
          : null,
      });
    }

    return usersData;
  } catch (error) {
    console.error("Error getting all users' progress:", error);
    throw error;
  }
}

/**
 * Check if a user is an admin
 * @param {string} userId - The user's ID
 * @returns {Promise<boolean>} - Whether the user is an admin
 */
export async function isUserAdmin(userId) {
  if (!userId) {
    return false;
  }

  try {
    const db = getFirestore();
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      return userDoc.data().isAdmin === true;
    }

    return false;
  } catch (error) {
    console.error("Error checking if user is admin:", error);
    return false;
  }
}

/**
 * Forces a refresh of assessment data for a user
 * Useful when assessment data isn't showing up correctly
 * @param {string} userId - The user's ID
 * @returns {Promise<Object>} - The updated assessment stats
 */
export async function refreshAssessmentData(userId) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  try {
    // First check if we have assessment scores
    const scoresRef = collection(db, "assessmentScores");
    const q = query(
      scoresRef,
      where("userId", "==", userId),
      orderBy("timestamp", "desc")
    );
    const snapshot = await getDocs(q);

    // If no assessment scores exist but the user has completed courses,
    // use their course completion as assessment scores
    if (snapshot.empty) {
      console.log("No assessment scores found, checking course completions");

      // Check for completed courses
      const learningRef = collection(db, "learningProgress");
      const courseQuery = query(
        learningRef,
        where("userId", "==", userId),
        where("completed", "==", true),
        limit(5)
      );

      try {
        const courseSnapshot = await getDocs(courseQuery);

        if (!courseSnapshot.empty) {
          console.log(
            `Found ${courseSnapshot.size} completed courses to use as assessments`
          );

          // Add assessment scores based on completed courses
          for (const courseDoc of courseSnapshot.docs) {
            const courseData = courseDoc.data();
            await addDoc(scoresRef, {
              userId,
              score: 100, // Completed course gets perfect score
              assessmentId: courseData.courseId,
              courseName: courseData.courseName || courseData.courseId,
              isFromCourse: true,
              timestamp: courseData.updatedAt || serverTimestamp(),
            });
            console.log(
              `Created assessment score for course: ${
                courseData.courseName || courseData.courseId
              }`
            );
          }

          // Also update progress to mark first assessment completed
          await updateUserProgress(userId, {
            firstAssessmentCompleted: true,
          });
        }
      } catch (courseError) {
        console.error("Error checking course completions:", courseError);
      }
    }

    // Get updated assessment stats
    const updatedStats = await getDetailedAssessmentStats(userId);
    return updatedStats;
  } catch (error) {
    console.error("Error refreshing assessment data:", error);
    throw error;
  }
}

/**
 * Updates user information in the userProgress document
 * @param {string} userId - The user's ID
 * @param {Object} userInfo - The user information to update (displayName, email, photoURL)
 * @param {boolean} updateUserCollection - Whether to also update the users collection
 * @returns {Promise<Object>} The updated user info
 */
export async function updateUserInfoInProgress(
  userId,
  userInfo,
  updateUserCollection = true
) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const db = getFirestore();
  try {
    // First get the current user info
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);

    // Get or merge user info
    const userData = userDoc.exists() ? userDoc.data() : {};
    const mergedUserInfo = {
      displayName:
        userInfo?.displayName || userData?.displayName || "Unknown User",
      email: userInfo?.email || userData?.email || "",
      photoURL: userInfo?.photoURL || userData?.photoURL || null,
    };

    // Update the userProgress document with user info
    const progressRef = doc(db, "userProgress", userId);
    const progressDoc = await getDoc(progressRef);

    if (progressDoc.exists()) {
      // Update existing progress with user info
      await updateDoc(progressRef, {
        userDisplayName: mergedUserInfo.displayName,
        userEmail: mergedUserInfo.email,
        userPhotoURL: mergedUserInfo.photoURL,
        updatedAt: serverTimestamp(),
      });
    } else {
      // Create new progress document with user info
      await setDoc(progressRef, {
        resumeCreated: false,
        coverLetterGenerated: false,
        firstAssessmentCompleted: false,
        profileCompleted: false,
        joinedCommunity: false,
        completionRate: 0,
        userDisplayName: mergedUserInfo.displayName,
        userEmail: mergedUserInfo.email,
        userPhotoURL: mergedUserInfo.photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // Also update the users collection if requested
    if (updateUserCollection && userDoc.exists()) {
      // Only update if the values are different
      const needsUpdate =
        (mergedUserInfo.displayName &&
          mergedUserInfo.displayName !== userData.displayName) ||
        (mergedUserInfo.email && mergedUserInfo.email !== userData.email) ||
        (mergedUserInfo.photoURL &&
          mergedUserInfo.photoURL !== userData.photoURL);

      if (needsUpdate) {
        await updateDoc(userRef, {
          displayName: mergedUserInfo.displayName,
          email: mergedUserInfo.email,
          photoURL: mergedUserInfo.photoURL,
          updatedAt: serverTimestamp(),
        });
      }
    } else if (updateUserCollection && !userDoc.exists()) {
      // Create user document if it doesn't exist
      await setDoc(userRef, {
        displayName: mergedUserInfo.displayName,
        email: mergedUserInfo.email,
        photoURL: mergedUserInfo.photoURL,
        isAdmin: false, // Default to non-admin
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return mergedUserInfo;
  } catch (error) {
    console.error("Error updating user info in progress:", error);
    throw error;
  }
}

/**
 * Gets the most up-to-date user info and updates all collections
 * @param {string} userId - The user's ID
 * @returns {Promise<Object>} - The user info object
 */
export async function refreshUserInfo(userId) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  try {
    const auth = getAuth();
    const currentUser = auth.currentUser;

    // Try to get user info from Auth first
    let userInfo = null;
    if (currentUser && currentUser.uid === userId) {
      userInfo = {
        displayName: currentUser.displayName || null,
        email: currentUser.email || null,
        photoURL: currentUser.photoURL || null,
      };
    }

    // If not available from Auth, try to get from users collection
    if (!userInfo || (!userInfo.displayName && !userInfo.email)) {
      const db = getFirestore();
      const userRef = doc(db, "users", userId);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists()) {
        const userData = userDoc.data();
        userInfo = {
          displayName: userData.displayName || null,
          email: userData.email || null,
          photoURL: userData.photoURL || null,
        };
      }
    }

    // If we found any user info, update all collections
    if (userInfo && (userInfo.displayName || userInfo.email)) {
      await updateUserInfoInProgress(userId, userInfo, true);
      return userInfo;
    }

    return null;
  } catch (error) {
    console.error("Error refreshing user info:", error);
    throw error;
  }
}

/**
 * Refreshes industry insights data and ensures it's up-to-date
 * @returns {Promise<Object>} The latest industry insights
 */
export async function refreshIndustryInsights() {
  const db = getFirestore();
  try {
    console.log("Refreshing industry insights data");

    // Check if insights document exists
    const insightsRef = doc(db, "industryInsights", "latest");
    const insightsDoc = await getDoc(insightsRef);

    if (insightsDoc.exists()) {
      // Update the existing document with refreshed data
      // Here you would typically fetch real-time data from an API
      // For now we'll just update the timestamps
      const updatedInsights = {
        ...insightsDoc.data(),
        lastUpdated: new Date().toISOString(),
        nextUpdate: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ).toISOString(),
        updatedAt: serverTimestamp(),
      };

      await updateDoc(insightsRef, updatedInsights);
      console.log("Industry insights refreshed in Firebase");

      return updatedInsights;
    } else {
      // Create the document if it doesn't exist
      const newInsights = {
        marketOutlook: "Positive",
        growthRate: 8.2,
        demandLevel: "High",
        topSkills: ["React", "Node.js", "SQL", "Communication"],
        keyTrends: ["Remote Work", "AI Integration", "Upskilling"],
        salaryRanges: [
          { role: "Software Engineer", min: 600, median: 1200, max: 2000 },
          { role: "Data Analyst", min: 500, median: 1000, max: 1800 },
        ],
        lastUpdated: new Date().toISOString(),
        nextUpdate: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ).toISOString(),
        updatedAt: serverTimestamp(),
        recommendedSkills: ["TypeScript", "Cloud", "Docker", "CI/CD", "React"],
      };

      await setDoc(insightsRef, newInsights);
      console.log("Created new industry insights in Firebase");

      return newInsights;
    }
  } catch (error) {
    console.error("Error refreshing industry insights:", error);
    throw error;
  }
}
