"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import IndustryInsightView from "@/components/IndustryInsight-view";
import { resourcesDb, db as userDb } from "@/lib/firebase";
import { collection, doc, getDoc, setDoc, query, where, getDocs } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { RefreshCw, Loader2 } from "lucide-react";
import { LoadingScreen } from "@/components/ui/loading-screen";

const IndustryInsightsPage = () => {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  const fetchInsights = async (forceRefresh = false) => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      // Check if user has profile information (from userDb)
      const userRef = doc(userDb, "users", user.uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists() || !userSnap.data().profileCompleted) {
        router.push('/onboarding');
        return;
      }

      // Get the user's industry - default to 'Technology' if not set
      const userData = userSnap.data();
      const industry = userData.industry || 'tech';
      
      // Check if insights already exist and are recent (less than 7 days old)
      const insightsRef = doc(resourcesDb, "industryInsights", user.uid);
      const insightsSnap = await getDoc(insightsRef);
      
      // If insights exist and are recent, and we're not forcing a refresh
      if (insightsSnap.exists() && !forceRefresh) {
        const insightsData = insightsSnap.data();
        const lastUpdated = insightsData.lastUpdated?.toDate() || new Date(0);
        const daysSinceUpdate = (new Date() - lastUpdated) / (1000 * 60 * 60 * 24);
        
        // If insights are less than 7 days old, use them
        if (daysSinceUpdate < 7) {
          setInsights({
            ...insightsData,
            // Ensure dates are JavaScript Date objects
            lastUpdated: lastUpdated,
            nextUpdate: insightsData.nextUpdate?.toDate() || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          });
          setLoading(false);
          return;
        }
      }
      
      // If we got here, we need to generate new insights
      // Call the API route
      setRefreshing(true);
      const response = await fetch('/api/generate-industry-insight', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ industry }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to generate insights: ${response.statusText}`);
      }
      
      const generatedInsights = await response.json();
      
      // Add timestamps
      const now = new Date();
      const nextUpdate = new Date();
      nextUpdate.setDate(now.getDate() + 7); // Update weekly
      
      const insightsToSave = {
        ...generatedInsights,
        industry,
        lastUpdated: now,
        nextUpdate: nextUpdate,
      };
      
      // Save to Firestore
      await setDoc(insightsRef, insightsToSave);
      
      // Update state
      setInsights({
        ...insightsToSave,
        // Ensure dates are JavaScript Date objects
        lastUpdated: now,
        nextUpdate: nextUpdate
      });
    } catch (err) {
      console.error("Error fetching industry insights:", err);
      setError(err.message || "Failed to load industry insights");
      
      // Use fallback data
      setInsights({
        industry: 'Technology',
        salaryRanges: [
          { role: 'Software Engineer', min: 70000, max: 150000, median: 110000, location: 'US' },
          { role: 'Data Scientist', min: 80000, max: 160000, median: 120000, location: 'US' },
          { role: 'Frontend Developer', min: 65000, max: 130000, median: 95000, location: 'US' },
          { role: 'DevOps Engineer', min: 75000, max: 160000, median: 115000, location: 'US' },
          { role: 'Product Manager', min: 80000, max: 170000, median: 125000, location: 'US' }
        ],
        growthRate: 12.5,
        demandLevel: 'HIGH',
        topSkills: ['JavaScript', 'Python', 'Cloud Computing', 'AI/ML', 'Data Analysis'],
        marketOutlook: 'POSITIVE',
        keyTrends: ['Remote Work', 'AI Integration', 'Cloud Migration', 'Cybersecurity Focus', 'DevOps Adoption'],
        recommendedSkills: ['React', 'Cloud Services', 'Machine Learning', 'Data Science', 'Containerization'],
        lastUpdated: new Date(),
        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  useEffect(() => {
    if (user && user.uid && resourcesDb) {
      fetchInsights();
    } else {
      console.log("[IndustryInsightsPage] Skipping fetchInsights: user or resourcesDb missing", { user, resourcesDb });
    }
  }, [user, resourcesDb]);
  
  // This useEffect will check if data needs to be refreshed automatically
  useEffect(() => {
    if (insights) {
      const lastUpdated = new Date(insights.lastUpdated);
      const now = new Date();
      const daysSinceUpdate = (now - lastUpdated) / (1000 * 60 * 60 * 24);

      // Automatically refresh if data is more than 7 days old
      if (daysSinceUpdate >= 7) {
        fetchInsights(true);
      }
    }
  }, [insights]);
  
  const handleRefresh = () => {
    fetchInsights(true);
  };
  if (loading && !insights) {
    return <LoadingScreen message="Loading industry insights..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black/50 px-4 py-8 flex flex-col items-center justify-center text-center">
        <div className="text-red-400 text-lg font-semibold mb-4">{error}</div>
        <Button onClick={() => fetchInsights(true)} className="mb-2">
          <RefreshCw className="mr-2 animate-spin" /> Retry
        </Button>
      </div>
    );
  }

  if (!insights) {
    return (
      <div className="min-h-screen bg-black/50 px-4 py-8 flex items-center justify-center text-white">
        No insights available.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black/50 px-4 py-8">
      <IndustryInsightView 
        insights={insights} 
        onRefresh={handleRefresh} 
        isRefreshing={refreshing} 
      />
    </div>
  );
}

export default IndustryInsightsPage;