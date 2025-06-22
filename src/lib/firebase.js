import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// For development purposes, we're using hardcoded values if env vars are not available
// In production, always use environment variables
const firebaseConfig = {
  apiKey: "AIzaSyDZsY_AGDO4vEcWtj-z_CXLC8gvjN0CLEA",
  authDomain: "zentor-14b1b.firebaseapp.com",
  projectId: "zentor-14b1b",
  storageBucket: "zentor-14b1b.appspot.com",
  messagingSenderId: "996541155435",
  appId: "1:996541155435:web:990e61c9e894f9d755c92e",
  measurementId: "G-092PG9STN4",
};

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

//  Initialize services with error handling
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
