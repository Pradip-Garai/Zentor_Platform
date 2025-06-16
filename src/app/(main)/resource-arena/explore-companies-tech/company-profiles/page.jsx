"use client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useState } from "react";

const companies = [
  { id: 1, name: "ACCENTURE", logo: "/companies_Logo/accenture.png" },
  { id: 2, name: "AMAZON", logo: "/companies_Logo/amazon.png" },
  { id: 3, name: "CAPGEMINI", logo: "/companies_Logo/Capgemini.png" },
  { id: 4, name: "COGNIZANT", logo: "/companies_Logo/cognizant.png" },
  { id: 5, name: "DELOITTE", logo: "/companies_Logo/deloitte.png" },
  { id: 6, name: "GOOGLE", logo: "/companies_Logo/google.png" },
  { id: 7, name: "HCL", logo: "/companies_Logo/HCL.png" },
  { id: 8, name: "IBM", logo: "/companies_Logo/ibm.png" },
  { id: 9, name: "INFOSYS", logo: "/companies_Logo/infosys.png" },
  { id: 10, name: "LTI MINDTREE", logo: "/companies_Logo/lti-mind.png" },
  { id: 11, name: "MICROSOFT", logo: "/companies_Logo/microsoft.png" },
  { id: 12, name: "TECH MAHINDRA", logo: "/companies_Logo/tech-mahindra.png" },
  { id: 13, name: "TCS", logo: "/companies_Logo/tcs.png" },
  { id: 14, name: "WIPRO", logo: "/companies_Logo/wipro.png" },
  { id: 15, name: "PAYPAL", logo: "/companies_Logo/Paypal-02.png" },
  { id: 16, name: "GOLDMAN SACHS", logo: "/companies_Logo/goldman.png" },
].sort((a, b) => a.name.localeCompare(b.name));

export default function CompanyList() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const handleCompanyClick = (companyName) => {
    router.push(
      `/resource-arena/explore-companies-tech/company-profiles/${companyName.toLowerCase().replace(/\s+/g, "-")}`
    );
  };

  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-black/95 px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
          Choose Your Dream Company
        </h1>
        <p className="text-gray-400 text-center mb-6">
          Click on a company to explore preparation resources
        </p>

        <div className="max-w-md mx-auto mb-8">
          <input
            type="text"
            placeholder="Search companies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-300"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((company) => (
            <motion.div
              key={company.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCompanyClick(company.name)}
            >
              <Card className="p-6 cursor-pointer transition-all duration-300 bg-gradient-to-br from-gray-900 to-black border-gray-800 hover:border-gray-500 border-2 hover:shadow-lg hover:shadow-gray-800/20">
                <div className="flex flex-col items-center justify-center min-h-[200px]">
                  <div className="w-32 h-32 relative mb-4">
                    <Image
                      src={company.logo}
                      alt={`${company.name} logo`}
                      fill
                      style={{ objectFit: "contain" }}
                      priority
                    />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-4">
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
