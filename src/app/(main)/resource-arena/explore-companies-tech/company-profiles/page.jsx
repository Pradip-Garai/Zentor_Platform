"use client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useEffect, useState, useCallback } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, limit } from "firebase/firestore";
import { Loader2 } from "lucide-react";

// Cache for storing fetched companies
const CACHE_KEY = "zentor_companies_cache";
const CACHE_EXPIRY = 1000 * 60 * 60; // 1 hour

export default function CompanyList() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  // Function to check if cache is valid
  const isValidCache = useCallback((cachedData) => {
    if (!cachedData) return false;
    const now = new Date().getTime();
    return now - cachedData.timestamp < CACHE_EXPIRY;
  }, []);

  // Fetch companies with caching
  const fetchCompanies = useCallback(async (retry = 0) => {
    setLoading(true);
    setError(null);
    
    try {
      // Try to get data from cache first
      const cachedCompanies = JSON.parse(localStorage.getItem(CACHE_KEY));
      
      if (isValidCache(cachedCompanies)) {
        console.log("Using cached companies data");
        setCompanies(cachedCompanies.data);
        setLoading(false);
        return;
      }
      
      console.log("Fetching fresh companies data");
      // If no valid cache, fetch from Firestore
      const companiesQuery = query(collection(db, "Companies"));
      const querySnapshot = await getDocs(companiesQuery);
      
      const companiesData = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: data.cid || doc.id,
          name: data.name,
          logo: data.logo,
        };
      });
      
      const sortedCompanies = companiesData.sort((a, b) => 
        a.name.localeCompare(b.name)
      );
      
      // Cache the fetched data with timestamp
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        data: sortedCompanies,
        timestamp: new Date().getTime()
      }));
      
      setCompanies(sortedCompanies);
    } catch (error) {
      console.error("Error fetching companies:", error);
      setError("Failed to load companies. Please try again.");
      
      // Retry logic (max 3 retries)
      if (retry < 3) {
        console.log(`Retrying... Attempt ${retry + 1}`);
        setTimeout(() => {
          setRetryCount(retry + 1);
        }, 1500); // Wait before retry
      }
    } finally {
      setLoading(false);
    }
  }, [isValidCache]);

  // Fetch companies on initial load and retry when retryCount changes
  useEffect(() => {
    fetchCompanies(retryCount);
  }, [fetchCompanies, retryCount]);

  const handleCompanyClick = (companyName) => {
    router.push(
      `/resource-arena/explore-companies-tech/company-profiles/${companyName.toLowerCase().replace(/\s+/g, "-")}`
    );
  };

  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  // Function to retry loading when there's an error
  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  // Skeleton loading component
  const CompanySkeleton = () => (
    <Card className="p-6 bg-gradient-to-br from-gray-900 to-black border-gray-800 border-2">
      <div className="flex flex-col items-center justify-center min-h-[200px]">
        <div className="w-32 h-32 bg-gray-800 rounded-md animate-pulse mb-4"></div>
        <div className="h-6 w-32 bg-gray-800 rounded-md animate-pulse mb-4"></div>
        <div className="h-4 w-40 bg-gray-800 rounded-md animate-pulse"></div>
      </div>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen -mt-7 bg-black/95 px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
            Choose Your Dream Company
          </h1>
          <p className="text-gray-400 text-center mb-6 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading company profiles...
          </p>
          
          <div className="max-w-md mx-auto mb-8">
            <div className="w-full h-10 rounded-lg bg-gray-900 animate-pulse"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <CompanySkeleton key={index} />
            ))}
          </div>
        </div>
      </div>
    );
  }
  
  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-black/95 px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-2 text-white">Unable to Load Companies</h1>
            <p className="text-gray-400 mb-6">{error}</p>
            <button 
              onClick={handleRetry}
              className="px-6 py-3 bg-gray-800 hover:bg-gray-700 transition-colors text-white rounded-lg"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen -mt-7 bg-black/95 px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
          Choose Your Dream Company
        </h1>
        <p className="text-gray-400 text-center mb-6">
          Click on a company to explore preparation resources
        </p>        <div className="max-w-md mx-auto mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="Search companies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-300"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            )}
          </div>
        </div>{filteredCompanies.length === 0 && searchQuery && (
          <div className="text-center py-12">
            <h3 className="text-xl text-white mb-2">No companies match your search</h3>
            <p className="text-gray-400">Try a different search term or clear the search</p>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((company, index) => (
            <motion.div
              key={company.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.5) }}
              onClick={() => handleCompanyClick(company.name)}
            >
              <Card className="p-6 cursor-pointer transition-all duration-300 bg-gradient-to-br from-gray-900 to-black border-gray-800 hover:border-gray-500 border-2 hover:shadow-lg hover:shadow-gray-800/20">
                <div className="flex flex-col items-center justify-center min-h-[200px]">
                  <div className="w-32 h-32 relative mb-4 bg-gray-900/50 rounded-md overflow-hidden">
                    <Image
                      src={company.logo}
                      alt={`${company.name} logo`}
                      fill
                      style={{ objectFit: "contain" }}
                      loading={index < 6 ? "eager" : "lazy"} 
                      priority={index < 6}
                      placeholder="blur"
                      blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+P+/HgAFeAJcIQyBKgAAAABJRU5ErkJggg=="
                    />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-4 text-center">
                    {company.name}
                  </h2>
                  <p className="text-gray-400 text-center">
                    Click to explore resources
                  </p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
