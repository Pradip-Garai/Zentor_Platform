'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { auth } from '@/lib/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  fetchSignInMethodsForEmail
} from 'firebase/auth';

export default function FirebaseTest() {
  const [status, setStatus] = useState('Not checked');
  const [error, setError] = useState(null);
  const [availableMethods, setAvailableMethods] = useState([]);

  const checkAuth = async () => {
    setStatus('Checking...');
    setError(null);
    
    try {
      // Check if Firebase auth is initialized
      if (!auth) {
        throw new Error('Firebase auth is not initialized');
      }

      // Try anonymous sign in
      try {
        await signInAnonymously(auth);
        setStatus('Firebase auth is working - Anonymous auth is enabled');
      } catch (error) {
        if (error.code === 'auth/operation-not-allowed') {
          setStatus('Anonymous auth is not enabled, but Firebase auth is initialized');
        } else {
          throw error;
        }
      }
      
      // Check available sign-in methods
      try {
        const methods = await fetchSignInMethodsForEmail(auth, 'test@example.com');
        setAvailableMethods(methods);
      } catch (error) {
        console.error('Error checking sign-in methods:', error);
      }
      
      return true;
    } catch (error) {
      console.error('Firebase auth check error:', error);
      setStatus('Failed');
      setError(error.message);
      return false;
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-black/30 max-w-xl mx-auto my-8">
      <h2 className="text-xl font-semibold mb-4">Firebase Authentication Test</h2>
      
      <div className="mb-4">
        <p><strong>Status:</strong> {status}</p>
        {error && (
          <p className="text-red-500 mt-2">
            <strong>Error:</strong> {error}
          </p>
        )}
        
        {availableMethods.length > 0 ? (
          <div className="mt-2">
            <p><strong>Available sign-in methods:</strong></p>
            <ul className="list-disc pl-5">
              {availableMethods.map((method, index) => (
                <li key={index}>{method}</li>
              ))}
            </ul>
          </div>
        ) : availableMethods.length === 0 && status !== 'Not checked' && !error ? (
          <p className="mt-2">
            <strong>Note:</strong> No sign-in methods are configured for this email. This is normal if you're testing with a non-existent email.
          </p>
        ) : null}
      </div>
      
      <div className="flex gap-4">
        <Button onClick={checkAuth}>
          Check Firebase Auth Status
        </Button>
      </div>
      
      <div className="mt-6">
        <h3 className="font-medium mb-2">Troubleshooting Steps:</h3>
        <ol className="list-decimal pl-5 space-y-1">
          <li>Make sure you've enabled Email/Password authentication in Firebase Console</li>
          <li>Verify that your Firebase configuration values are correct</li>
          <li>Check if your project's domain is allowed in Firebase Authentication settings</li>
          <li>Restart your Next.js development server</li>
        </ol>
      </div>
    </div>
  );
}
