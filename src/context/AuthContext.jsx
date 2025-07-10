"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { userCache } from "@/lib/utils";
import { updateUserInfoInProgress } from "@/lib/dashboard";

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [userPreloaded, setUserPreloaded] = useState(false);
  // Create a new user document in Firestore with better error handling
  const createUserDocument = async (user) => {
    if (!user || !db) {
      console.log("Cannot create user document: user or db is null");
      return null;
    }

    try {
      const userRef = doc(db, "users", user.uid);

      // First try to get the document to see if it exists
      try {
        const userSnap = await getDoc(userRef);

        // If it exists, just return the reference
        if (userSnap.exists()) {
          return userRef;
        }
      } catch (readError) {
        // Might be a permission error on read, but we'll try writing anyway
        console.warn("Error checking if user exists:", readError.message);
      }

      // Try to create the document with retries
      let attempts = 0;
      const maxAttempts = 3;

      while (attempts < maxAttempts) {
        try {
          // Ensure we store the complete full name, not just the first part
          console.log("Creating document with displayName:", user.displayName);
          await setDoc(userRef, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || "",
            photoURL: user.photoURL || "",
            createdAt: new Date(), // Use regular Date instead of serverTimestamp to avoid potential issues
            lastLogin: new Date(),
          });
          console.log("User document created successfully");
          return userRef;
        } catch (writeError) {
          attempts++;
          console.error(
            `Error creating user document (attempt ${attempts}/${maxAttempts}):`,
            writeError
          );

          if (writeError.code === "permission-denied") {
            console.warn(
              "Permission denied. Please check Firestore security rules."
            );
          }

          if (attempts >= maxAttempts) {
            console.error(
              "Max attempts reached. Could not create user document."
            );
            // Instead of failing completely, we'll return null but still let auth succeed
            return null;
          }

          // Wait before retry
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }
    } catch (outerError) {
      console.error("Unexpected error in createUserDocument:", outerError);
      return null;
    }
  };
  useEffect(() => {
    // Preload user data from localStorage if available
    const preloadedUser = userCache.getUser();
    if (preloadedUser) {
      setUser(preloadedUser);
      setUserPreloaded(true);
      console.log(
        "Preloaded user from localStorage:",
        preloadedUser.displayName
      );
    }

    let ignoreAuthChange = false;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      // Skip if we're in the middle of a logout operation
      if (ignoreAuthChange) {
        console.log("Ignoring auth state change due to ongoing logout");
        return;
      }

      if (user) {
        console.log("Auth state changed: User logged in", user.displayName);

        // Check if our session is still valid on the server
        try {
          const sessionResponse = await fetch("/api/auth/session", {
            method: "GET",
            credentials: "include",
          });

          const sessionData = await sessionResponse.json();

          // If server says we're not authenticated but Firebase says we are,
          // we need to create a new session
          if (!sessionData.authenticated) {
            console.log("Server session invalid, creating new session");
            const idToken = await user.getIdToken(true); // Force refresh the token

            await fetch("/api/auth/session", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ token: idToken }),
              credentials: "include",
            });
          }
        } catch (sessionError) {
          console.error("Error checking session:", sessionError);
        }

        // Initial user object with Firebase Auth data
        const userData = {
          uid: user.uid,
          email: user.email,
          displayName:
            user.displayName || (user.email ? user.email.split("@")[0] : ""),
          photoURL: user.photoURL,
        };

        // If displayName is missing in auth, update it with email prefix
        if (!user.displayName && user.email) {
          const generatedName = user.email.split("@")[0];
          try {
            // Generate an avatar based on the email
            const encodedName = encodeURIComponent(generatedName);
            const avatarUrl = `https://ui-avatars.com/api/?name=${encodedName}&background=random&color=fff&size=200`;

            await updateProfile(user, {
              displayName: generatedName,
              photoURL: user.photoURL || avatarUrl,
            });

            userData.displayName = generatedName;
            userData.photoURL = user.photoURL || avatarUrl;

            console.log("Updated auth profile with generated name from email");
          } catch (profileError) {
            console.error(
              "Failed to update auth profile with email name:",
              profileError
            );
          }
        }

        // Try to get additional user info from Firestore
        try {
          const userRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userRef);

          if (userDoc.exists()) {
            const firestoreData = userDoc.data();

            // Check if profile is completed
            if (firestoreData.profileCompleted) {
              setIsProfileComplete(true);
            } else {
              setIsProfileComplete(false);
            } // Always use Firestore displayName if it exists
            if (firestoreData.displayName) {
              // Set for the local user state to ensure UI displays correctly
              userData.displayName = firestoreData.displayName;

              // Force update the Firebase Auth profile for consistency
              try {
                if (user.displayName !== firestoreData.displayName) {
                  await updateProfile(user, {
                    displayName: firestoreData.displayName,
                  });
                  console.log(
                    "Updated auth profile with Firestore displayName:",
                    firestoreData.displayName
                  );
                }
              } catch (profileError) {
                console.error("Failed to update auth profile:", profileError);
              }
            }

            // Same for photoURL
            if (!userData.photoURL && firestoreData.photoURL) {
              userData.photoURL = firestoreData.photoURL;
            }
          }
          // Update user document with latest login and ensure we're using the most accurate data
          await setDoc(
            userRef,
            {
              lastLogin: new Date(),
              ...userData,
            },
            { merge: true }
          );

          // Also update user info in userProgress collection
          // try {
          //   await updateUserInfoInProgress(user.uid, userData);
          //   console.log("Updated user info in userProgress collection");
          // } catch (progressError) {
          //   console.error(
          //     "Error updating user info in progress collection:",
          //     progressError
          //   );
          // }
        } catch (error) {
          console.error("Error fetching Firestore user data:", error);
        }

        // Ensure auth token is set in cookie (important for page refreshes)
        try {
          const idToken = await user.getIdToken();

          // Check if session exists
          const sessionResponse = await fetch("/api/auth/session", {
            method: "GET",
          });

          if (
            !sessionResponse.ok ||
            !(await sessionResponse.json()).authenticated
          ) {
            // Session doesn't exist or is invalid, create a new one
            const createResponse = await fetch("/api/auth/session", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ token: idToken }),
            });

            if (!createResponse.ok) {
              console.error(
                "Failed to create session during auth state change:",
                createResponse.status
              );
            }
          }
        } catch (tokenError) {
          console.error(
            "Error setting auth token during auth state change:",
            tokenError
          );
        }
        // Ensure we're using the latest data from either Auth or Firestore
        console.log("Setting user state with:", userData);
        setUser(userData);

        // Store user data in localStorage for preloading on subsequent visits
        userCache.setUser(userData);
      } else {
        console.log("Auth state changed: User logged out");

        // Clean up local state
        setUser(null);
        setIsProfileComplete(false);

        // Clear stored user data
        userCache.clearAll();

        // Check and clear server-side session when Firebase reports logout
        try {
          const sessionResponse = await fetch("/api/auth/session", {
            method: "GET",
            credentials: "include",
          });

          const sessionData = await sessionResponse.json();

          // If server still thinks we're authenticated but Firebase says we're not,
          // we need to clear the server session
          if (sessionData.authenticated) {
            console.log("Clearing orphaned server session");
            await fetch("/api/auth/logout", {
              method: "POST",
              credentials: "include",
            });
          }
        } catch (sessionError) {
          console.error(
            "Error checking/clearing session on logout:",
            sessionError
          );
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);
  const signup = async (email, password, displayName) => {
    try {
      // Log to check if auth is initialized properly
      console.log(
        "Firebase auth status:",
        auth ? "initialized" : "not initialized"
      );

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      // Update profile to include displayName
      // Make sure we're using the complete full name, not just the first part
      // Use either the provided displayName or generate one from the email
      const userDisplayName =
        displayName && displayName.trim()
          ? displayName.trim()
          : email.split("@")[0];
      console.log("Signup with full name:", userDisplayName);

      try {
        // Generate default profile picture URL (using UI Avatars API or similar)
        // This creates a profile image based on initials
        const encodedName = encodeURIComponent(userDisplayName);
        const avatarUrl = `https://ui-avatars.com/api/?name=${encodedName}&background=random&color=fff&size=200`;

        // Update the profile with the displayName and generated avatar
        await updateProfile(userCredential.user, {
          displayName: userDisplayName,
          photoURL: avatarUrl,
        });

        console.log("Updated user profile with name and generated avatar");
      } catch (profileError) {
        console.error("Error updating profile:", profileError);
        // Continue with the sign-up process even if profile update fails
      }
      // Create user document in Firestore with complete information
      try {
        // Force set the displayName in the userCredential object to ensure consistency
        // Make sure we're using the complete full name (including first name and surname)
        const updatedUserCredential = {
          ...userCredential.user,
          displayName: userDisplayName, // This should now contain the full name
          photoURL: userCredential.user.photoURL || avatarUrl || "",
        };

        console.log("Creating user document with full name:", userDisplayName);

        // Create user document with additional metadata
        await createUserDocument({
          ...updatedUserCredential,
          lastLogin: new Date(),
        });

        // Update local state
        setUser({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userDisplayName,
          photoURL: userCredential.user.photoURL || avatarUrl || "",
        });
      } catch (firestoreError) {
        console.error(
          "Error saving user to Firestore (continuing with signup):",
          firestoreError
        );
        // We'll continue the signup process even if Firestore operations fail
      }

      // Store token in cookie - critical for middleware
      try {
        const idToken = await userCredential.user.getIdToken();

        const response = await fetch("/api/auth/session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-new-user": "true" // Add flag to indicate this is a new user
          },
          body: JSON.stringify({ token: idToken }),
        });

        if (!response.ok) {
          console.error(
            "Failed to create session after signup:",
            response.status,
            response.statusText
          );
          // Even if session creation fails, we continue with signup
        } else {
          console.log("Signup session created successfully");
        }
      } catch (sessionError) {
        console.error("Error saving session after signup:", sessionError);
        // Continue even if session storage fails
      }

      return userCredential;
    } catch (error) {
      // Enhanced error logging
      console.error("Firebase signup error:", error.code, error.message);
      throw error;
    }
  };
  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Set a displayName from email if one doesn't exist
      if (!userCredential.user.displayName) {
        const generatedName = email.split("@")[0];
        try {
          // Generate an avatar based on the email
          const encodedName = encodeURIComponent(generatedName);
          const avatarUrl = `https://ui-avatars.com/api/?name=${encodedName}&background=random&color=fff&size=200`;

          await updateProfile(userCredential.user, {
            displayName: generatedName,
            photoURL: userCredential.user.photoURL || avatarUrl,
          });

          console.log("Updated user profile with generated name from email");
        } catch (profileError) {
          console.error("Error updating profile during login:", profileError);
        }
      }

      // Try to check/update user document on login, but don't fail login if it doesn't work
      try {
        // Get user document to ensure we have the most up-to-date user information
        const userRef = doc(db, "users", userCredential.user.uid);
        const userDoc = await getDoc(userRef);

        if (userDoc.exists()) {
          // Always use the Firestore displayName if it exists
          const firestoreDisplayName = userDoc.data().displayName;

          // If Firestore has a displayName, make sure auth profile is updated with it
          if (
            firestoreDisplayName &&
            userCredential.user.displayName !== firestoreDisplayName
          ) {
            try {
              await updateProfile(userCredential.user, {
                displayName: firestoreDisplayName,
              });
              console.log(
                "Updated Firebase Auth displayName from Firestore:",
                firestoreDisplayName
              );
            } catch (error) {
              console.error(
                "Failed to update auth profile with Firestore name:",
                error
              );
            }
          }

          // Update the lastLogin timestamp and other user details
          await setDoc(
            userRef,
            {
              lastLogin: new Date(),
              // Ensure all essential user fields exist
              uid: userCredential.user.uid,
              email: userCredential.user.email,
              // Always preserve the Firestore displayName if it exists
              displayName:
                firestoreDisplayName ||
                userCredential.user.displayName ||
                email.split("@")[0],
              photoURL:
                userCredential.user.photoURL || userDoc.data().photoURL || "",
            },
            { merge: true }
          );
        } else {
          // If user document doesn't exist, create it
          await createUserDocument({
            ...userCredential.user,
            displayName: userCredential.user.displayName || email.split("@")[0],
          });
        }
      } catch (firestoreError) {
        console.error(
          "Error updating user document (continuing with login):",
          firestoreError
        );
      }

      // Get the ID token and store in cookie - this is critical for middleware
      try {
        const idToken = await userCredential.user.getIdToken();

        const response = await fetch("/api/auth/session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token: idToken }),
        });

        if (!response.ok) {
          console.error(
            "Failed to create session:",
            response.status,
            response.statusText
          );
          // Even if session creation fails, we continue with login
        } else {
          console.log("Session created successfully");
        }
      } catch (sessionError) {
        console.error(
          "Error saving session (continuing with login):",
          sessionError
        );
        // Continue with login even if session creation fails
      }

      // Immediately update the user state in React to ensure the UI displays the correct information
      // This solves the issue where the wrong name shows until reload
      try {
        // Get the latest user data from Firestore to ensure we have the correct displayName
        const userRef = doc(db, "users", userCredential.user.uid);
        const userDoc = await getDoc(userRef);

        // Create a user object with the most accurate data
        const updatedUserData = {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          // Prioritize Firestore displayName
          displayName:
            userDoc.exists() && userDoc.data().displayName
              ? userDoc.data().displayName
              : userCredential.user.displayName || email.split("@")[0],
          photoURL:
            userCredential.user.photoURL ||
            (userDoc.exists() ? userDoc.data().photoURL : ""),
        };

        console.log(
          "Login complete - updating user state with:",
          updatedUserData.displayName
        );

        // Update the local user state
        setUser(updatedUserData);
      } catch (stateError) {
        console.error("Error updating user state after login:", stateError);
      }

      return userCredential;
    } catch (error) {
      console.error("Login error:", error.code, error.message);
      throw error;
    }
  };
  const logout = async () => {
    try {
      console.log("Starting logout process");

      // First sign out from Firebase (important to do this first)
      await signOut(auth);
      console.log("Firebase signOut completed");

      // Clear local user state
      setUser(null);
      setIsProfileComplete(false);

      // Clear cached user data
      userCache.clearAll();
      console.log("Local state and cache cleared");

      // Finally clear auth cookie
      try {
        const response = await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "include", // Important for cookie operations
        });

        if (!response.ok) {
          console.error(
            "Failed to clear auth cookie:",
            response.status,
            response.statusText
          );
          throw new Error("Failed to clear auth cookie");
        } else {
          console.log("Auth cookie cleared successfully");
        }
      } catch (cookieError) {
        console.error("Error clearing auth cookie:", cookieError);
        throw cookieError;
      }

      // Force a page reload to ensure all state is cleared
      window.location.href = "/";

      return true;
    } catch (error) {
      console.error("Logout error:", error);
      throw error;
    }
  };

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      // Request additional profile information
      provider.addScope("profile");
      provider.addScope("email");

      const userCredential = await signInWithPopup(auth, provider);

      // Log the photoURL to help with debugging
      console.log("Google login photoURL:", userCredential.user.photoURL);
      // We'll update the user state AFTER checking Firestore to ensure we use the correct name
      // Try to create/update user document in Firestore with the profile info
      try {
        // Get the Google profile data
        const userRef = doc(db, "users", userCredential.user.uid);

        // Check if the user document already exists
        const userDoc = await getDoc(userRef);

        // Preserve existing Firestore displayName if it exists
        let displayNameToUse = userCredential.user.displayName || "";
        if (userDoc.exists() && userDoc.data().displayName) {
          displayNameToUse = userDoc.data().displayName;

          // If Firestore has a different displayName than Auth, update Auth to match
          if (displayNameToUse !== userCredential.user.displayName) {
            try {
              await updateProfile(userCredential.user, {
                displayName: displayNameToUse,
              });
              console.log(
                "Updated Google Auth profile with Firestore displayName:",
                displayNameToUse
              );
            } catch (error) {
              console.error("Failed to update Google Auth profile:", error);
            }
          }
        }

        // Check if this is a new user or existing user
        const isNewUser = !userDoc.exists();
        
        // Update or create the user document with all profile data
        await setDoc(
          userRef,
          {
            uid: userCredential.user.uid,
            email: userCredential.user.email,
            displayName: displayNameToUse,
            photoURL: userCredential.user.photoURL || "",
            provider: "google",
            lastLogin: new Date(),
            createdAt: userDoc.exists() ? userDoc.data().createdAt : new Date(),
          },
          { merge: true }
        );
      } catch (firestoreError) {
        console.error(
          "Error saving Google user to Firestore (continuing):",
          firestoreError
        );
      }

      // Try to get the ID token and store in cookie - critical for middleware
      try {
        const idToken = await userCredential.user.getIdToken();

        // Check if this is a new user created during this sign-in
        const isNewUser = userCredential.user.metadata.creationTime === 
                         userCredential.user.metadata.lastSignInTime;
        
        const response = await fetch("/api/auth/session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // Only set the new user flag if this is actually a new user
            ...(isNewUser && { "x-new-user": "true" })
          },
          body: JSON.stringify({ token: idToken }),
        });

        if (!response.ok) {
          console.error(
            "Failed to create session for Google login:",
            response.status,
            response.statusText
          );
          // Even if session creation fails, we continue with login
        } else {
          console.log("Google login session created successfully");
        }
      } catch (sessionError) {
        console.error(
          "Error saving session for Google login (continuing):",
          sessionError
        );
      }

      // Now that we've updated Firestore and Auth, update the local React state with the most accurate data
      try {
        // Get the latest user data from Firestore
        const userRef = doc(db, "users", userCredential.user.uid);
        const userDoc = await getDoc(userRef);

        // Create a user object with the most accurate data
        const updatedUserData = {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          // Prioritize Firestore displayName, then Auth displayName
          displayName:
            userDoc.exists() && userDoc.data().displayName
              ? userDoc.data().displayName
              : userCredential.user.displayName || "",
          photoURL:
            userCredential.user.photoURL ||
            (userDoc.exists() ? userDoc.data().photoURL : ""),
        };

        console.log(
          "Google login complete - updating user state with:",
          updatedUserData.displayName
        );

        // Update the local user state
        setUser(updatedUserData);
      } catch (stateError) {
        console.error(
          "Error updating user state after Google login:",
          stateError
        );
      }

      return userCredential;
    } catch (error) {
      console.error("Google sign-in error:", error.code, error.message);
      throw error;
    }
  };
  const resetPassword = async (email) => {
    try {
      // 1. Check if user exists in Firestore
      const q = query(collection(db, "users"), where("email", "==", email));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        // No user found with this email
        const error = new Error("No account found with this email.");
        error.code = "auth/user-not-found";
        throw error;
      }

      // 2. If user exists, send the reset email
      await sendPasswordResetEmail(auth, email, {
        url: window.location.origin + "/auth/signin",
        handleCodeInApp: false,
      });

      console.log("Password reset email sent to:", email);
      return true;
    } catch (error) {
      console.error(
        "Error sending password reset email:",
        error.code,
        error.message
      );
      throw error;
    }
  };

  // Function to update user profile
  const updateUserProfile = async (data) => {
    try {
      if (!auth.currentUser) {
        throw new Error("User not authenticated");
      }

      // Make sure we preserve the full display name (including surname)
      const fullDisplayName = data.displayName
        ? data.displayName.trim()
        : auth.currentUser.displayName;
      console.log("Updating profile with full name:", fullDisplayName);

      // Update Firebase Auth profile - only updateProfile supports certain fields
      await updateProfile(auth.currentUser, {
        displayName: fullDisplayName,
        photoURL: data.photoURL || auth.currentUser.photoURL,
      });

      // Prepare data for Firestore update
      const firestoreData = {
        fullName: fullDisplayName, // Store as fullName field
        displayName: fullDisplayName, // Also store as displayName for compatibility
        photoURL: data.photoURL || auth.currentUser.photoURL,
        updatedAt: new Date(),
      };

      // Copy relevant profile fields from provided data
      const profileFields = [
        "profileCompleted",
        "userType",
        "bio",
        "skills",
        "industry",
        "specialization",
        "college",
        "degree",
        "field",
        "gradYear",
        "currentYear",
        "company",
        "position",
        "yearsOfExperience",
        "expertise",
      ];

      // Add any profile fields that exist in the data
      profileFields.forEach((field) => {
        if (data[field] !== undefined) {
          firestoreData[field] = data[field];
        }
      });

      // Update user in Firestore
      const userRef = doc(db, "users", auth.currentUser.uid);
      await setDoc(userRef, firestoreData, { merge: true });

      // Get fresh ID token with updated claims
      await auth.currentUser.getIdToken(true);

      // Update the local user state with all fields
      setUser((prev) => {
        // Start with previous user data
        const updatedUser = { ...prev };

        // Update basic profile fields
        updatedUser.fullName = fullDisplayName;
        updatedUser.displayName = fullDisplayName;
        updatedUser.photoURL = data.photoURL || prev?.photoURL || null;

        // Update profile fields from the provided data
        profileFields.forEach((field) => {
          if (data[field] !== undefined) {
            updatedUser[field] = data[field];
          }
        });

        return updatedUser;
      });

      return true;
    } catch (error) {
      console.error("Error updating profile:", error);
      throw error;
    }
  };
  // Function to check if user profile is complete
  const checkProfileCompletion = async (userId) => {
    if (!userId) return false;

    try {
      const userRef = doc(db, "users", userId);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists() && userDoc.data().profileCompleted) {
        // Update local state
        setIsProfileComplete(true);

        // Also update the user object to include the profileCompleted flag
        setUser((prev) => ({
          ...prev,
          profileCompleted: true,
          ...userDoc.data(), // Include all user data from Firestore to ensure we have everything
        }));

        return true;
      } else {
        setIsProfileComplete(false);

        // Update the user object to mark profile as not completed
        if (user) {
          setUser((prev) => ({
            ...prev,
            profileCompleted: false,
          }));
        }

        return false;
      }
    } catch (error) {
      console.error("Error checking profile completion:", error);
      setIsProfileComplete(false);
      return false;
    }
  };

  // Function to refresh the authentication token
  const refreshToken = async () => {
    if (!auth.currentUser) return null;

    try {
      // Force refresh the token
      const newToken = await auth.currentUser.getIdToken(true);

      // Update server session with new token
      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ token: newToken }),
      });

      if (!response.ok) {
        throw new Error("Failed to update session with refreshed token");
      }

      return newToken;
    } catch (error) {
      console.error("Error refreshing token:", error);
      return null;
    }
  };

  // Set up a periodic token refresh
  useEffect(() => {
    if (!user) return;

    // Refresh token every 30 minutes to ensure it doesn't expire
    const tokenRefreshInterval = setInterval(refreshToken, 30 * 60 * 1000);

    return () => clearInterval(tokenRefreshInterval);
  }, [user]);
  return (
    <AuthContext.Provider
      value={{
        user,
        setUser, // Add setUser to the context
        login,
        signup,
        logout,
        signInWithGoogle,
        resetPassword,
        updateUserProfile,
        loading,
        isProfileComplete,
        checkProfileCompletion,
        refreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
