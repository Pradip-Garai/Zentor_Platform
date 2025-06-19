'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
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
          await setDoc(userRef, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || '',
            photoURL: user.photoURL || '',
            createdAt: new Date(), // Use regular Date instead of serverTimestamp to avoid potential issues
            lastLogin: new Date(),
          });
          console.log("User document created successfully");
          return userRef;
        } catch (writeError) {
          attempts++;
          console.error(`Error creating user document (attempt ${attempts}/${maxAttempts}):`, writeError);
          
          if (writeError.code === 'permission-denied') {
            console.warn("Permission denied. Please check Firestore security rules.");
          }
          
          if (attempts >= maxAttempts) {
            console.error("Max attempts reached. Could not create user document.");
            // Instead of failing completely, we'll return null but still let auth succeed
            return null;
          }
          
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
    } catch (outerError) {
      console.error("Unexpected error in createUserDocument:", outerError);
      return null;
    }
  };  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Initial user object with Firebase Auth data
        const userData = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || (user.email ? user.email.split('@')[0] : ''),
          photoURL: user.photoURL
        };
        
        // If displayName is missing in auth, update it with email prefix
        if (!user.displayName && user.email) {
          const generatedName = user.email.split('@')[0];
          try {
            // Generate an avatar based on the email
            const encodedName = encodeURIComponent(generatedName);
            const avatarUrl = `https://ui-avatars.com/api/?name=${encodedName}&background=random&color=fff&size=200`;
            
            await updateProfile(user, {
              displayName: generatedName,
              photoURL: user.photoURL || avatarUrl
            });
            
            userData.displayName = generatedName;
            userData.photoURL = user.photoURL || avatarUrl;
            
            console.log("Updated auth profile with generated name from email");
          } catch (profileError) {
            console.error("Failed to update auth profile with email name:", profileError);
          }
        }
        
        // Try to get additional user info from Firestore
        try {
          const userRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userRef);
          
          if (userDoc.exists()) {
            const firestoreData = userDoc.data();
            
            // If displayName is missing in auth but exists in Firestore, use that
            if (!userData.displayName && firestoreData.displayName) {
              userData.displayName = firestoreData.displayName;
              
              // Also update the Firebase Auth profile for future sessions
              try {
                await updateProfile(user, { displayName: firestoreData.displayName });
                console.log("Updated auth profile with Firestore displayName");
              } catch (profileError) {
                console.error("Failed to update auth profile:", profileError);
              }
            }
            
            // Same for photoURL
            if (!userData.photoURL && firestoreData.photoURL) {
              userData.photoURL = firestoreData.photoURL;
            }
          }
          
          // Update user document with latest login
          await setDoc(userRef, {
            lastLogin: new Date(),
            ...userData
          }, { merge: true });
          
        } catch (error) {
          console.error("Error fetching Firestore user data:", error);
        }
        
        // Ensure auth token is set in cookie (important for page refreshes)
        try {
          const idToken = await user.getIdToken();
          
          // Check if session exists
          const sessionResponse = await fetch('/api/auth/session', {
            method: 'GET',
          });
          
          if (!sessionResponse.ok || !(await sessionResponse.json()).authenticated) {
            // Session doesn't exist or is invalid, create a new one
            const createResponse = await fetch('/api/auth/session', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ token: idToken }),
            });
            
            if (!createResponse.ok) {
              console.error("Failed to create session during auth state change:", createResponse.status);
            }
          }
        } catch (tokenError) {
          console.error("Error setting auth token during auth state change:", tokenError);
        }
        
        setUser(userData);
      } else {
        setUser(null);
        
        // Clear auth cookie when user is null
        try {
          await fetch('/api/auth/logout', {
            method: 'POST',
          });
        } catch (logoutError) {
          console.error("Error clearing session during auth state change:", logoutError);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);
    const signup = async (email, password, displayName) => {
    try {
      // Log to check if auth is initialized properly
      console.log("Firebase auth status:", auth ? "initialized" : "not initialized");
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile to include displayName
      // Use either the provided displayName or generate one from the email
      const userDisplayName = displayName || email.split('@')[0];
      
      try {
        // Generate default profile picture URL (using UI Avatars API or similar)
        // This creates a profile image based on initials
        const encodedName = encodeURIComponent(userDisplayName);
        const avatarUrl = `https://ui-avatars.com/api/?name=${encodedName}&background=random&color=fff&size=200`;
        
        // Update the profile with the displayName and generated avatar
        await updateProfile(userCredential.user, { 
          displayName: userDisplayName, 
          photoURL: avatarUrl
        });
        
        console.log("Updated user profile with name and generated avatar");
      } catch (profileError) {
        console.error("Error updating profile:", profileError);
        // Continue with the sign-up process even if profile update fails
      }
      
      // Try to create user document in Firestore, but don't let it fail the entire signup
      try {
        await createUserDocument({
          ...userCredential.user,
          displayName: userDisplayName,
          photoURL: userCredential.user.photoURL || ''
        });
      } catch (firestoreError) {
        console.error("Error saving user to Firestore (continuing with signup):", firestoreError);
        // We'll continue the signup process even if Firestore operations fail
      }
      
      // Store token in cookie - critical for middleware
      try {
        const idToken = await userCredential.user.getIdToken();
        
        const response = await fetch('/api/auth/session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token: idToken }),
        });
        
        if (!response.ok) {
          console.error("Failed to create session after signup:", response.status, response.statusText);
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
  };  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Set a displayName from email if one doesn't exist
      if (!userCredential.user.displayName) {
        const generatedName = email.split('@')[0];
        try {
          // Generate an avatar based on the email
          const encodedName = encodeURIComponent(generatedName);
          const avatarUrl = `https://ui-avatars.com/api/?name=${encodedName}&background=random&color=fff&size=200`;
          
          await updateProfile(userCredential.user, {
            displayName: generatedName,
            photoURL: userCredential.user.photoURL || avatarUrl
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
          // If the user doesn't have a displayName in Firebase Auth but has one in Firestore
          // update their profile to include it
          if (!userCredential.user.displayName && userDoc.data().displayName) {
            await updateProfile(userCredential.user, { 
              displayName: userDoc.data().displayName 
            });
          }
          
          // Update the lastLogin timestamp and other user details
          await setDoc(userRef, {
            lastLogin: new Date(),
            // Ensure all essential user fields exist
            uid: userCredential.user.uid,
            email: userCredential.user.email,
            displayName: userCredential.user.displayName || userDoc.data().displayName || email.split('@')[0],
            photoURL: userCredential.user.photoURL || userDoc.data().photoURL || '',
          }, { merge: true });
        } else {
          // If user document doesn't exist, create it
          await createUserDocument({
            ...userCredential.user,
            displayName: userCredential.user.displayName || email.split('@')[0]
          });
        }
      } catch (firestoreError) {
        console.error("Error updating user document (continuing with login):", firestoreError);
      }
      
      // Get the ID token and store in cookie - this is critical for middleware
      try {
        const idToken = await userCredential.user.getIdToken();
        
        const response = await fetch('/api/auth/session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token: idToken }),
        });
        
        if (!response.ok) {
          console.error("Failed to create session:", response.status, response.statusText);
          // Even if session creation fails, we continue with login
        } else {
          console.log("Session created successfully");
        }
      } catch (sessionError) {
        console.error("Error saving session (continuing with login):", sessionError);
        // Continue with login even if session creation fails
      }
      
      return userCredential;
    } catch (error) {
      console.error("Login error:", error.code, error.message);
      throw error;
    }
  };
  const logout = async () => {
    try {
      setUser(null);
      
      // Clear auth cookie first
      try {
        const response = await fetch('/api/auth/logout', {
          method: 'POST',
        });
        
        if (!response.ok) {
          console.error("Failed to clear auth cookie:", response.status, response.statusText);
        } else {
          console.log("Auth cookie cleared successfully");
        }
      } catch (cookieError) {
        console.error("Error clearing auth cookie:", cookieError);
      }
      
      // Then sign out from Firebase
      await signOut(auth);
      
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      // Request additional profile information
      provider.addScope('profile');
      provider.addScope('email');
      
      const userCredential = await signInWithPopup(auth, provider);
      
      // Log the photoURL to help with debugging
      console.log("Google login photoURL:", userCredential.user.photoURL);
      
      // Update the local user state immediately to ensure the UI has access to the photoURL
      setUser({
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.displayName || '',
        photoURL: userCredential.user.photoURL || ''
      });
      
      // Try to create/update user document in Firestore with the profile info
      try {
        // Get the Google profile data
        const userRef = doc(db, "users", userCredential.user.uid);
        
        // Update or create the user document with all profile data
        await setDoc(userRef, {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userCredential.user.displayName || '',
          photoURL: userCredential.user.photoURL || '',
          provider: 'google',
          lastLogin: new Date(),
          createdAt: serverTimestamp(),
        }, { merge: true });
        
      } catch (firestoreError) {
        console.error("Error saving Google user to Firestore (continuing):", firestoreError);
      }
      
      // Try to get the ID token and store in cookie - critical for middleware
      try {
        const idToken = await userCredential.user.getIdToken();
        
        const response = await fetch('/api/auth/session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token: idToken }),
        });
        
        if (!response.ok) {
          console.error("Failed to create session for Google login:", response.status, response.statusText);
          // Even if session creation fails, we continue with login
        } else {
          console.log("Google login session created successfully");
        }
      } catch (sessionError) {
        console.error("Error saving session for Google login (continuing):", sessionError);
      }
      
      return userCredential;
    } catch (error) {
      console.error("Google sign-in error:", error.code, error.message);
      throw error;
    }
  };

  const resetPassword = async (email) => {
    return await sendPasswordResetEmail(auth, email);
  };

  // Function to update user profile
  const updateUserProfile = async (data) => {
    try {
      if (!auth.currentUser) {
        throw new Error("User not authenticated");
      }
      
      // Update Firebase Auth profile
      await updateProfile(auth.currentUser, {
        displayName: data.displayName || auth.currentUser.displayName,
        photoURL: data.photoURL || auth.currentUser.photoURL
      });
      
      // Update user in Firestore
      const userRef = doc(db, "users", auth.currentUser.uid);
      await setDoc(userRef, {
        displayName: data.displayName || auth.currentUser.displayName,
        photoURL: data.photoURL || auth.currentUser.photoURL,
        updatedAt: new Date()
      }, { merge: true });
      
      // Update the local user state
      setUser(prev => ({
        ...prev,
        displayName: data.displayName || prev.displayName,
        photoURL: data.photoURL || prev.photoURL
      }));
      
      return true;
    } catch (error) {
      console.error("Error updating profile:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        login, 
        signup, 
        logout, 
        signInWithGoogle,
        resetPassword,
        updateUserProfile,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
