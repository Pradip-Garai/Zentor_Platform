import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// For development purposes, we're using hardcoded values if env vars are not available
// In production, always use environment variables
// --- User Data Firebase Config ---
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// --- Resources Data Firebase Config ---
const resourcesFirebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_RESOURCES_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_RESOURCES_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_RESOURCES_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_RESOURCES_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_RESOURCES_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_RESOURCES_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_RESOURCES_FIREBASE_MEASUREMENT_ID,
};

// --- Initialize User Data Firebase App ---
let app;
try {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  console.log("Firebase app initialized successfully");
} catch (error) {
  console.error("Firebase initialization error:", error);
  // Fallback to try again with just the required fields
  if (!getApps().length) {
    const minimalConfig = {
      apiKey: firebaseConfig.apiKey,
      authDomain: firebaseConfig.authDomain,
      projectId: firebaseConfig.projectId,
    };
    try {
      app = initializeApp(minimalConfig);
      console.log("Firebase initialized with minimal config");
    } catch (fallbackError) {
      console.error("Firebase fallback initialization failed:", fallbackError);
      throw new Error("Could not initialize Firebase");
    }
  } else {
    app = getApp();
  }
}

// --- Initialize Resources Data Firebase App ---
let resourcesApp;
try {
  resourcesApp = getApps().find(a => a.name === 'resourcesApp')
    ? getApp('resourcesApp')
    : initializeApp(resourcesFirebaseConfig, 'resourcesApp');
  console.log("Resources Firebase app initialized successfully");
} catch (error) {
  console.error("Resources Firebase initialization error:", error);
  resourcesApp = null;
}

//  Initialize services for User Data Firebase
export let auth;
export let db;
export let storage;

try {
  auth = getAuth(app);
  console.log("Firebase auth initialized");
} catch (error) {
  console.error("Firebase auth initialization error:", error);
  auth = null;
}

try {
  db = getFirestore(app);
  console.log("Firestore initialized");
} catch (error) {
  console.error("Firestore initialization error:", error);
  db = null;
}

try {
  storage = getStorage(app);
  console.log("Firebase Storage initialized");
} catch (error) {
  console.error("Firebase Storage initialization error:", error);
  storage = null;
}

//  Initialize services for Resources Data Firebase
export let resourcesDb;
export let resourcesStorage;

if (resourcesApp) {
  try {
    resourcesDb = getFirestore(resourcesApp);
    console.log("Resources Firestore initialized");
  } catch (error) {
    console.error("Resources Firestore initialization error:", error);
    resourcesDb = null;
  }
  try {
    resourcesStorage = getStorage(resourcesApp);
    console.log("Resources Storage initialized");
  } catch (error) {
    console.error("Resources Storage initialization error:", error);
    resourcesStorage = null;
  }
} else {
  resourcesDb = null;
  resourcesStorage = null;
}
