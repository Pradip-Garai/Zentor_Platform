"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import IndustryInsightView from "@/components/IndustryInsight-view";
import { db as userDb } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { LoadingScreen } from "@/components/ui/loading-screen";

// Constants for localStorage caching
const INSIGHTS_CACHE_KEY = 'zentor_industry_insights';
const CACHE_DURATION_DAYS = 7;

// Cache utilities
const insightsCache = {
  get: (industry) => {
    try {
      const cached = localStorage.getItem(`${INSIGHTS_CACHE_KEY}_${industry}`);
      if (!cached) return null;
      
      const parsedData = JSON.parse(cached);
      const now = new Date();
      const cachedDate = new Date(parsedData.cachedAt);
      const daysDifference = (now - cachedDate) / (1000 * 60 * 60 * 24);
      
      // Return cached data if it's less than 7 days old
      if (daysDifference < CACHE_DURATION_DAYS) {
        return {
          ...parsedData.data,
          lastUpdated: cachedDate,
          nextUpdate: new Date(cachedDate.getTime() + CACHE_DURATION_DAYS * 24 * 60 * 60 * 1000)
        };
      }
      
      // Cache is stale, remove it
      localStorage.removeItem(`${INSIGHTS_CACHE_KEY}_${industry}`);
      return null;
    } catch (error) {
      console.error('Error reading insights from cache:', error);
      return null;
    }
  },
  
  set: (industry, data) => {
    try {
      const cacheData = {
        data,
        cachedAt: new Date().toISOString()
      };
      localStorage.setItem(`${INSIGHTS_CACHE_KEY}_${industry}`, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Error saving insights to cache:', error);
    }
  },
  
  clear: (industry) => {
    try {
      localStorage.removeItem(`${INSIGHTS_CACHE_KEY}_${industry}`);
    } catch (error) {
      console.error('Error clearing insights cache:', error);
    }
  }
};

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

      // Get the user's industry - default to 'tech' if not set
      const userData = userSnap.data();
      const industry = userData.industry || 'tech';
      
      // Check localStorage cache first (unless forcing refresh)
      if (!forceRefresh) {
        const cachedInsights = insightsCache.get(industry);
        if (cachedInsights) {
          console.log(`Using cached industry insights for ${industry}`);
          setInsights(cachedInsights);
          setLoading(false);
          return;
        }
      }
      
      // Generate fresh insights via API
      console.log(`Generating fresh industry insights for ${industry}`);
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
      const nextUpdate = new Date(now.getTime() + CACHE_DURATION_DAYS * 24 * 60 * 60 * 1000);
      
      const insightsData = {
        ...generatedInsights,
        industry,
        lastUpdated: now,
        nextUpdate: nextUpdate,
      };
      
      // Cache the insights in localStorage
      insightsCache.set(industry, insightsData);
      
      // Update state
      setInsights(insightsData);
      
    } catch (err) {
      console.error("Error fetching industry insights:", err);
      setError(err.message || "Failed to load industry insights");
      
      // Use fallback data
      const fallbackData = {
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
        nextUpdate: new Date(Date.now() + CACHE_DURATION_DAYS * 24 * 60 * 60 * 1000)
      };
      
      setInsights(fallbackData);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  useEffect(() => {
    if (user && user.uid && userDb) {
      fetchInsights();
    } else {
      console.log("[IndustryInsightsPage] Skipping fetchInsights: user missing", { user });
    }
  }, [user]);
  
  // This useEffect will check if data needs to be refreshed automatically
  useEffect(() => {
    if (insights) {
      const lastUpdated = new Date(insights.lastUpdated);
      const now = new Date();
      const daysSinceUpdate = (now - lastUpdated) / (1000 * 60 * 60 * 24);

      // Automatically refresh if data is more than 7 days old
      if (daysSinceUpdate >= CACHE_DURATION_DAYS) {
        console.log('Auto-refreshing stale insights');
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