import React from 'react'

function ExperiencePreview({resumeInfo}) {
  console.log("ExperiencePreview rendering with:", resumeInfo?.experience);
  
  if (!resumeInfo || !resumeInfo.experience || !Array.isArray(resumeInfo.experience) || resumeInfo.experience.length === 0) {
    console.warn("Missing or invalid experience data in ExperiencePreview");
    return null;
  }
  
  // Helper function to safely format dates
  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    } catch (e) {
      return dateString;
    }
  };

  const themeColor = resumeInfo?.themeColor || '#9f5bff';

  return (
     <div className='my-6' style={{ color: themeColor }}>
        <h2 className='text-center font-bold text-sm mb-2'
        style={{
            color: themeColor
        }}
        >Professional Experience</h2>
        <hr style={{
            borderColor: themeColor
        }} />{resumeInfo?.experience && Array.isArray(resumeInfo.experience) && resumeInfo.experience.map((experience, index) => (
            experience && (
                <div key={index} className='my-5'>
                    <h2 className='text-sm font-bold'
                        style={{
                            color: resumeInfo?.themeColor || '#000000'
                        }}>
                        {experience?.title || 'Position'}
                    </h2>
                    <div className='text-xs flex justify-between items-center'>
                        <div>
                            <span className='font-medium'>{experience?.companyName || ''}</span>
                            {(experience?.city || experience?.state) && (
                                <span> - {experience?.city || ''}{experience?.state && `, ${experience?.state}`}</span>
                            )}
                        </div>
                        <div>
                            {experience?.startDate && (
                                <span>{formatDate(experience.startDate)} - </span>
                            )}
                            {experience?.currentlyWorking ? 
                                <span>Present</span> : 
                                <span>{experience?.endDate && formatDate(experience.endDate)}</span>
                            }
                        </div>
                    </div>
                    <div className='text-xs my-2' dangerouslySetInnerHTML={{__html: experience?.workSummery || ''}} />
                </div>
            )
        ))}
    </div>
  )
}

export default ExperiencePreview