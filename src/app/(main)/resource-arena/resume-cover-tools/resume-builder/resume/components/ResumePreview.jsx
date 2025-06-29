import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import React, { useContext } from 'react'
import PersonalDetailPreview from './preview/PersonalDetailPreview'
import SummeryPreview from './preview/SummeryPreview'
import ExperiencePreview from './preview/ExperiencePreview'
import EducationalPreview from './preview/EducationalPreview'
import SkillsPreview from './preview/SkillsPreview'

function ResumePreview() {
    const { resumeInfo } = useContext(ResumeInfoContext);
    
    console.log("ResumePreview rendering with resumeInfo:", resumeInfo);
    
    // Directly use resumeInfo from context
    const currentResumeInfo = resumeInfo;

    // Render loading state or error message if data is not ready
    if (!currentResumeInfo || !currentResumeInfo.personalDetails) {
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
                borderColor: currentResumeInfo.themeColor
            }}
        >
            {/* Personal Detail */}
            <PersonalDetailPreview resumeInfo={currentResumeInfo} />
            
            {/* Professional Summary */}
            {currentResumeInfo.summery && <SummeryPreview resumeInfo={currentResumeInfo} />}

            {/* Skills */}
            {currentResumeInfo.skills && currentResumeInfo.skills.length > 0 && (
                <SkillsPreview resumeInfo={currentResumeInfo} />
            )}

            {/* Projects Section */}
            {currentResumeInfo.projects && currentResumeInfo.projects.length > 0 && (
                 <div className='my-6' style={{ color: currentResumeInfo.themeColor }}>
                    <h2 className='text-center font-bold text-sm mb-2' style={{ color: currentResumeInfo.themeColor }}>Projects</h2>
                    <hr style={{ borderColor: currentResumeInfo.themeColor }} />
                    {/* Render actual projects */}
                    {currentResumeInfo.projects.map((project, index) => (
                        <div key={index} className='my-3'>
                            <h3 className='font-semibold text-sm' style={{ color: currentResumeInfo.themeColor }}>{project.projectName}</h3>
                            <p className='text-xs text-gray-600'>{project.technologiesUsed}</p>
                            <p className='text-xs text-gray-700 mt-1'>{project.description}</p>
                            {project.projectUrl && (
                                <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className='text-xs text-blue-600 underline'>{project.projectUrl}</a>
                            )}
                        </div>
                    ))}
                </div>
            )}
            {/* Display placeholder if no projects */}
             {!(currentResumeInfo.projects && currentResumeInfo.projects.length > 0) && (
                 <div className='my-6' style={{ color: currentResumeInfo.themeColor }}>
                    <h2 className='text-center font-bold text-sm mb-2' style={{ color: currentResumeInfo.themeColor }}>Projects</h2>
                    <hr style={{ borderColor: currentResumeInfo.themeColor }} />
                    <p className='text-xs mt-2 text-gray-400' style={{ color: '#e5e7eb' }}>No projects added yet.</p>
                </div>
             )}

            {/* Professional Experience / Internships */}
            {currentResumeInfo.experience && currentResumeInfo.experience.length > 0 && (
                <ExperiencePreview resumeInfo={currentResumeInfo} />
            )}
                
            {/* Educational */}
            {currentResumeInfo.education && currentResumeInfo.education.length > 0 && (
                <EducationalPreview resumeInfo={currentResumeInfo} />
            )}

            {/* Achievement Section */}
             {currentResumeInfo.achievements && currentResumeInfo.achievements.length > 0 && (
                 <div className='my-6' style={{ color: currentResumeInfo.themeColor }}>
                    <h2 className='text-center font-bold text-sm mb-2' style={{ color: currentResumeInfo.themeColor }}>Achievements</h2>
                    <hr style={{ borderColor: currentResumeInfo.themeColor }} />
                     {/* Render actual achievements here when component is ready */}
                     {/* {currentResumeInfo.achievements.map((achievement, index) => ( ... ))} */}
                     {!(currentResumeInfo.achievements && currentResumeInfo.achievements.length > 0) && (
                         <p className='text-xs mt-2 text-gray-400' style={{ color: '#e5e7eb' }}>No achievements added yet.</p>
                     )}
                </div>
             )}
             {!(currentResumeInfo.achievements && currentResumeInfo.achievements.length > 0) && (
                 <div className='my-6' style={{ color: currentResumeInfo.themeColor }}>
                    <h2 className='text-center font-bold text-sm mb-2' style={{ color: currentResumeInfo.themeColor }}>Achievements</h2>
                    <hr style={{ borderColor: currentResumeInfo.themeColor }} />
                    <p className='text-xs mt-2 text-gray-400' style={{ color: '#e5e7eb' }}>No achievements added yet.</p>
                </div>
             )}

            {/* Certification Section */}
             {currentResumeInfo.certifications && currentResumeInfo.certifications.length > 0 && (
                 <div className='my-6' style={{ color: currentResumeInfo.themeColor }}>
                    <h2 className='text-center font-bold text-sm mb-2' style={{ color: currentResumeInfo.themeColor }}>Certifications</h2>
                    <hr style={{ borderColor: currentResumeInfo.themeColor }} />
                     {/* Render actual certifications here when component is ready */}
                     {/* {currentResumeInfo.certifications.map((certification, index) => ( ... ))} */}
                     {!(currentResumeInfo.certifications && currentResumeInfo.certifications.length > 0) && (
                         <p className='text-xs mt-2 text-gray-400' style={{ color: '#e5e7eb' }}>No certifications added yet.</p>
                     )}
                </div>
             )}
             {!(currentResumeInfo.certifications && currentResumeInfo.certifications.length > 0) && (
                 <div className='my-6' style={{ color: currentResumeInfo.themeColor }}>
                    <h2 className='text-center font-bold text-sm mb-2' style={{ color: currentResumeInfo.themeColor }}>Certifications</h2>
                    <hr style={{ borderColor: currentResumeInfo.themeColor }} />
                    <p className='text-xs mt-2 text-gray-400' style={{ color: '#e5e7eb' }}>No certifications added yet.</p>
                </div>
             )}

        </div>
    )
}

export default ResumePreview