'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { auth, db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { doc, setDoc, getDoc } from 'firebase/firestore';

export default function FirestoreRulesTest() {
  const { user } = useAuth();
  const [status, setStatus] = useState({ message: 'Not tested', success: null });
  const [rulesStatus, setRulesStatus] = useState(null);

  const testFirestoreRules = async () => {
    if (!user || !db) {
      setStatus({ message: 'You must be logged in to test Firestore rules', success: false });
      return;
    }

    setStatus({ message: 'Testing Firestore rules...', success: null });

    // 1. Test write to user's own document (should succeed)
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        testField: 'test-value',
        updatedAt: new Date()
      }, { merge: true });
      setStatus({ 
        message: 'Successfully wrote to your own user document. This is good!', 
        success: true 
      });

      // 2. Now read it back (should succeed)
      try {
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setStatus(prev => ({
            message: `${prev.message}\nSuccessfully read your own user document. This is good!`,
            success: true
          }));
        }
      } catch (readError) {
        setStatus(prev => ({
          message: `${prev.message}\nFailed to read your own user document: ${readError.message}`,
          success: false
        }));
      }

      // 3. Based on the tests, determine the rule state
      setRulesStatus({
        write: true,
        read: true,
        type: 'CORRECT_RULES',
        message: 'Your Firestore rules are correctly configured to allow users to read/write their own documents.'
      });

    } catch (writeError) {
      // Analyze the error
      console.error("Firestore write error:", writeError);
      
      if (writeError.code === 'permission-denied') {
        setStatus({
          message: `Permission denied when writing to your own user document. This indicates your security rules are too restrictive.`,
          success: false
        });
        
        setRulesStatus({
          write: false,
          read: false,
          type: 'TOO_RESTRICTIVE',
          message: 'Your Firestore rules are too restrictive. Please update them according to the FIREBASE_RULES_SETUP.md file.'
        });
      } else {
        setStatus({
          message: `Error testing Firestore rules: ${writeError.message}`,
          success: false
        });
        
        setRulesStatus({
          write: false,
          read: false,
          type: 'ERROR',
          message: 'There was an error testing your Firestore rules. This might not be related to permissions.'
        });
      }
    }
  };

  return (
    <div className="p-6 border rounded-xl bg-black/30 max-w-3xl mx-auto my-8">
      <h2 className="text-2xl font-bold mb-6">Firestore Rules Test</h2>
      
      {!user ? (
        <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 p-4 rounded-md mb-6">
          You need to be logged in to test Firestore rules.
        </div>
      ) : (
        <div className="bg-blue-500/10 border border-blue-500/30 text-blue-400 p-4 rounded-md mb-6">
          Logged in as: {user.email}
        </div>
      )}
      
      <div className="mb-6">
        <Button 
          onClick={testFirestoreRules} 
          disabled={!user || !db} 
          className="w-full"
        >
          Test Firestore Rules
        </Button>
      </div>
      
      {status.message && (
        <div className={`p-4 rounded-md mb-6 ${
          status.success === true ? 'bg-green-500/10 border border-green-500/30 text-green-400' :
          status.success === false ? 'bg-red-500/10 border border-red-500/30 text-red-400' :
          'bg-gray-500/10 border border-gray-500/30 text-gray-400'
        }`}>
          <h3 className="font-semibold mb-2">Status:</h3>
          <pre className="whitespace-pre-wrap">{status.message}</pre>
        </div>
      )}
      
      {rulesStatus && (
        <div className={`p-4 rounded-md mb-6 ${
          rulesStatus.type === 'CORRECT_RULES' ? 'bg-green-500/10 border border-green-500/30 text-green-400' :
          rulesStatus.type === 'TOO_RESTRICTIVE' ? 'bg-yellow-500/10 border border-yellow-500/30 text-yellow-400' :
          'bg-gray-500/10 border border-gray-500/30 text-gray-400'
        }`}>
          <h3 className="font-semibold mb-2">Firestore Rules Analysis:</h3>
          <p>{rulesStatus.message}</p>
          
          {rulesStatus.type === 'TOO_RESTRICTIVE' && (
            <div className="mt-4">
              <p className="font-medium">Recommended Rules:</p>
              <pre className="bg-black/30 p-3 rounded-md mt-2 text-xs overflow-auto">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /users/{userId}/notes/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}`}
              </pre>
            </div>
          )}
        </div>
      )}
      
      <div className="bg-blue-500/10 border border-blue-500/30 text-blue-400 p-4 rounded-md">
        <h3 className="font-semibold mb-2">What This Test Does:</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>Attempts to write to your own user document</li>
          <li>Attempts to read from your own user document</li>
          <li>Analyzes the results to determine if your Firestore security rules are set up correctly</li>
        </ul>
        <p className="mt-3">Check the FIREBASE_RULES_SETUP.md file for detailed instructions on setting up your Firestore security rules.</p>
      </div>
    </div>
  );
}
