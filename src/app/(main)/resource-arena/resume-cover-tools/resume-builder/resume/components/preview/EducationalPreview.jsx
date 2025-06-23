import React from 'react'

function EducationalPreview({resumeInfo}) {
  console.log("EducationalPreview rendering with:", resumeInfo?.education);
  
  if (!resumeInfo || !resumeInfo.education || !Array.isArray(resumeInfo.education) || resumeInfo.education.length === 0) {
    console.warn("Missing or invalid education data in EducationalPreview");
    return null;
  }
  
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  
  return (
    <div className='my-6' style={{ color: themeColor }}>
    <h2 className='text-center font-bold text-sm mb-2'
    style={{
        color: themeColor
    }}
    >Education</h2>
    <hr style={{
        borderColor: themeColor
    }} />{resumeInfo?.education && Array.isArray(resumeInfo.education) && resumeInfo.education.map((education, index) => (
        education && (
            <div key={index} className='my-5'>
                <h2 className='text-sm font-bold'
                    style={{
                        color: themeColor
                    }}
                >{education.universityName || ''}</h2>
                <h2 className='text-xs flex justify-between' style={{ color: themeColor }}>
                    {education?.degree || ''} {education?.major ? `in ${education.major}` : ''}
                    <span>
                        {education?.startDate ? education.startDate : ''} 
                        {education?.startDate && education?.endDate ? ' - ' : ''} 
                        {education?.endDate ? education.endDate : ''}
                    </span>
                </h2>
                <p className='text-xs my-2' style={{ color: themeColor }}>
                    {education?.description || ''}
                </p>
            </div>
        )
    ))}

    </div>
  )
}

export default EducationalPreview