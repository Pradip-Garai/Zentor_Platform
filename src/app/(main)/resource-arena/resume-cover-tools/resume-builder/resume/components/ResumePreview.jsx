import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import React, { useContext, useEffect, useState } from 'react'
import PersonalDetailPreview from './preview/PersonalDetailPreview'
import SummeryPreview from './preview/SummeryPreview'
import ExperiencePreview from './preview/ExperiencePreview'
import EducationalPreview from './preview/EducationalPreview'
import SkillsPreview from './preview/SkillsPreview'

function ResumePreview() {
    const { resumeInfo } = useContext(ResumeInfoContext);
    const [localResumeInfo, setLocalResumeInfo] = useState(null);
    
    // Process and standardize data on initial load and whenever resumeInfo changes
    useEffect(() => {
        console.log("ResumePreview - context resumeInfo updated:", JSON.stringify(resumeInfo, null, 2));
        
        if (!resumeInfo) {
            console.error("Resume data is null or undefined");
            setLocalResumeInfo(null);
            return;
        }
        
        try {
            // Create deep copy to avoid reference issues
            const cleanData = JSON.parse(JSON.stringify(resumeInfo));
            
            // Ensure personalDetails exists and has expected structure
            if (!cleanData.personalDetails || typeof cleanData.personalDetails !== 'object') {
                console.warn("Missing personalDetails - creating default");
                cleanData.personalDetails = {
                    firstName: '',
                    lastName: '',
                    jobTitle: '',
                    address: '',
                    phone: '',
                    email: '',
                    linkedin: '',
                    portfolio: ''
                };
            }
            
            // Ensure all nested arrays are properly initialized
            cleanData.experience = Array.isArray(cleanData.experience) ? cleanData.experience : [];
            cleanData.education = Array.isArray(cleanData.education) ? cleanData.education : [];
            cleanData.skills = Array.isArray(cleanData.skills) ? cleanData.skills : [];
            
            // Ensure themeColor exists
            cleanData.themeColor = cleanData.themeColor || '#9f5bff';
            
            console.log("ResumePreview - processed data:", cleanData);
            setLocalResumeInfo(cleanData);
        } catch (error) {
            console.error("Error processing resume data:", error);
            setLocalResumeInfo(null);
        }
    }, [resumeInfo]);
    
    // Render loading state or error message if data is not ready
    if (!localResumeInfo) {
        return (
            <div className='shadow-lg min-h-[29.7cm] w-[21cm] max-w-full mx-auto bg-white p-14 border-t-[20px] flex items-center justify-center'>
                <p className="text-gray-500">Loading resume data...</p>
            </div>
        );
    }

    return (
        <div 
            className='shadow-lg min-h-[29.7cm] w-[21cm] max-w-full mx-auto bg-white p-14 border-t-[20px]'
            style={{
                borderColor: localResumeInfo.themeColor
            }}
        >
            {/* Personal Detail */}
            <PersonalDetailPreview resumeInfo={localResumeInfo} />
            
            {/* Summery */}
            {localResumeInfo.summery && (
                <SummeryPreview resumeInfo={localResumeInfo} />
            )}
            
            {/* Professional Experience */}
            {localResumeInfo.experience && localResumeInfo.experience.length > 0 && (
                <ExperiencePreview resumeInfo={localResumeInfo} />
            )}
                
            {/* Educational */}
            {localResumeInfo.education && localResumeInfo.education.length > 0 && (
                <EducationalPreview resumeInfo={localResumeInfo} />
            )}
                
            {/* Skills */}
            {localResumeInfo.skills && localResumeInfo.skills.length > 0 && (
                <SkillsPreview resumeInfo={localResumeInfo} />
            )}
        </div>
    )
}

export default ResumePreview