'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { doc, setDoc, getDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function FirestoreTest() {
  const { user } = useAuth();
  const [status, setStatus] = useState('Not tested');
  const [error, setError] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [userData, setUserData] = useState(null);

  const testFirestore = async () => {
    if (!user) {
      setStatus('Failed - User not authenticated');
      return;
    }
    
    if (!db) {
      setStatus('Failed - Firestore not initialized');
      return;
    }
    
    setStatus('Testing...');
    setError(null);
    
    try {
      // 1. Test reading user data
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        setUserData(userSnap.data());
        setStatus('Success - User document exists');
      } else {
        setStatus('Warning - User document does not exist');
        
        // Create user document if it doesn't exist
        try {
          await setDoc(userRef, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || '',
            createdAt: new Date(),
          });
          setStatus('Success - Created new user document');
          
          // Verify creation
          const newUserSnap = await getDoc(userRef);
          setUserData(newUserSnap.data());
        } catch (createError) {
          setStatus('Failed - Could not create user document');
          setError(createError.message);
          return;
        }
      }
      
      // 2. Test writing a test note
      if (noteText) {
        try {
          const notesRef = doc(collection(db, "users", user.uid, "notes"), Date.now().toString());
          await setDoc(notesRef, {
            text: noteText,
            createdAt: new Date()
          });
          setStatus((prev) => prev + ' | Note saved successfully');
        } catch (noteError) {
          setStatus((prev) => prev + ' | Failed to save note');
          setError((prev) => (prev ? prev + '\n' + noteError.message : noteError.message));
        }
      }

    } catch (firestoreError) {
      console.error('Firestore test error:', firestoreError);
      setStatus('Failed');
      setError(firestoreError.message);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-black/30 max-w-xl mx-auto my-8">
      <h2 className="text-xl font-semibold mb-4">Firestore Database Test</h2>
      
      {user ? (
        <p className="mb-4 text-green-500">User authenticated as {user.email}</p>
      ) : (
        <p className="mb-4 text-yellow-500">Not authenticated. Please login first.</p>
      )}
      
      <div className="mb-4">
        <p><strong>Status:</strong> {status}</p>
        {error && (
          <p className="text-red-500 mt-2">
            <strong>Error:</strong> {error}
          </p>
        )}
        
        {userData && (
          <div className="mt-4 p-3 border rounded bg-slate-800/50">
            <h3 className="text-sm font-medium mb-2">User Document Data:</h3>
            <pre className="text-xs overflow-auto">{JSON.stringify(userData, null, 2)}</pre>
          </div>
        )}
      </div>
      
      <div className="space-y-4">
        <div>
          <Input
            placeholder="Add a test note"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            className="mb-2"
          />
        </div>
        
        <Button onClick={testFirestore} disabled={!user || !db}>
          Test Firestore Connection
        </Button>
      </div>
      
      <div className="mt-6">
        <h3 className="font-medium mb-2">Troubleshooting Steps:</h3>
        <ol className="list-decimal pl-5 space-y-1">
          <li>Make sure Firestore database is enabled in Firebase Console</li>
          <li>Verify that your security rules allow read/write access</li>
          <li>Check that storageBucket in your config is correct</li>
          <li>Look for CORS or network issues in browser console</li>
        </ol>
      </div>
    </div>
  );
}
