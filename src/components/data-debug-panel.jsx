'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { validateUserCollections, ensureDashboardCollections } from '@/lib/dashboard';
import { getAuth } from 'firebase/auth';

export function DataDebugPanel() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const auth = getAuth();
  const userId = auth.currentUser?.uid;

  const checkCollections = async () => {
    if (!userId) {
      toast(
        <div>
          <strong className="text-red-500">Not logged in</strong>
          <div>You must be logged in to check data</div>
        </div>
      );
      return;
    }
    
    setLoading(true);
    try {
      const status = await validateUserCollections(userId);
      setResult(status);
      toast(
        <div>
          <strong>Data Check Complete</strong>
          <div>Check the debug panel for results</div>
        </div>
      );
    } catch (error) {
      console.error("Error checking collections:", error);
      toast(
        <div>
          <strong className="text-red-500">Error</strong>
          <div>Failed to check data collections</div>
        </div>
      );
    } finally {
      setLoading(false);
    }
  };
  
  const fixCollections = async () => {
    if (!userId) {
      toast(
        <div>
          <strong className="text-red-500">Not logged in</strong>
          <div>You must be logged in to fix data</div>
        </div>
      );
      return;
    }
    
    setLoading(true);
    try {
      await ensureDashboardCollections(userId);
      const status = await validateUserCollections(userId);
      setResult(status);
      toast(
        <div>
          <strong className="text-green-500">Data Fixed</strong>
          <div>Firebase collections have been created/fixed</div>
        </div>
      );
    } catch (error) {
      console.error("Error fixing collections:", error);
      toast(
        <div>
          <strong className="text-red-500">Error</strong>
          <div>Failed to fix data collections</div>
        </div>
      );
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="border border-gray-700 rounded-md p-4 my-4">
      <h3 className="text-lg font-medium mb-2">Dashboard Data Debug</h3>
      <div className="flex gap-2 mb-4">
        <Button 
          onClick={checkCollections} 
          disabled={loading}
          variant="outline"
          size="sm"
        >
          Check Data
        </Button>
        <Button 
          onClick={fixCollections} 
          disabled={loading}
          variant="outline"
          size="sm"
        >
          Fix Data
        </Button>
      </div>
      
      {result && (
        <Alert className="mt-2">
          <AlertTitle>Data Collection Status</AlertTitle>
          <AlertDescription>
            <ul className="text-sm mt-2">
              <li>User Document: {result.userExists ? '✅' : '❌'}</li>
              <li>Progress Document: {result.progressExists ? '✅' : '❌'}</li>
              <li>Activity Records: {result.hasActivities ? '✅' : '❌'}</li>
              <li>Assessment Scores: {result.hasScores ? '✅' : '❌'}</li>
              <li>Industry Insights: {result.insightsExist ? '✅' : '❌'}</li>
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
