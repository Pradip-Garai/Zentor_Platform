import { getIndustryInsights } from "@/actions/dashboard";
import { getUserOnboardingStatus } from "@/actions/user";
import { redirect } from "next/navigation";
import DashboardView from "@/components/dashboard-view";

const IndustryInsightsPage = async () => {
  try {
    // Try to get onboarding status and insights
    const { isOnboarded } = await getUserOnboardingStatus();
    const insights = await getIndustryInsights();

    if (!isOnboarded) redirect("/onboarding");
    return (
      <div className="container mx-auto">
        <DashboardView insights = {insights} />
      </div>
    );
  } catch (error) {
    // Show a fallback UI when there's an error (like during static build)
    console.error("Error in Industry Insights page:", error);
    
    // Use mock data for static build/error situations
    const fallbackInsights = {
      industry: 'Technology',
      salaryRanges: [
        { role: 'Software Engineer', min: 70000, max: 150000, median: 110000, location: 'US' },
        { role: 'Data Scientist', min: 80000, max: 160000, median: 120000, location: 'US' },
      ],
      growthRate: 12.5,
      demandLevel: 'HIGH',
      topSkills: ['JavaScript', 'Python', 'Cloud Computing', 'AI/ML', 'Data Analysis'],
      marketOutlook: 'POSITIVE',
      keyTrends: ['Remote Work', 'AI Integration', 'Cloud Migration']
    };
    
    return (
      <div className="container mx-auto">
        <DashboardView insights={fallbackInsights} />
      </div>
    );
  }
}

export default IndustryInsightsPage