import React, { useEffect } from 'react'

function PersonalDetailPreview({resumeInfo}) {
  console.log("PersonalDetailPreview rendering with:", resumeInfo?.personalDetails);
  
  useEffect(() => {
    console.log("PersonalDetailPreview mounted/updated with:", resumeInfo?.personalDetails);
  }, [resumeInfo]);
  
  if (!resumeInfo) {
    console.warn("Missing resumeInfo in PersonalDetailPreview");
    return (
      <div className="text-center p-4">
        <p className="text-gray-400">Resume data not available</p>
      </div>
    );
  }
  
  // Initialize personal details or use defaults to prevent errors
  const personalDetails = resumeInfo.personalDetails || {};
  const { 
    firstName = '', 
    lastName = '', 
    jobTitle = '', 
    address = '', 
    phone = '', 
    email = '',
    linkedin = '',
    github = '',
    customContacts = []
  } = personalDetails;
  
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  
  // Log the final data that will be rendered
  console.log("PersonalDetailPreview rendering data:", {
    name: `${firstName} ${lastName}`,
    jobTitle,
    address,
    contact: `${phone} | ${email}`,
    themeColor
  });
  
  return (
    <div className="personal-details-preview" style={{ color: themeColor }}>
        <h2 className='font-bold text-xl text-center'
          style={{
              color: themeColor
          }}
        >
            {firstName} {lastName}
        </h2>
        
        {jobTitle && (
          <h2 className='text-center text-sm font-medium my-1'>
            {jobTitle}
          </h2>
        )}
        
        {address && (
          <h2 className='text-center font-normal text-xs'
            style={{
                color: themeColor
            }}>
            {address}
          </h2>
        )}
        
        <div className='flex flex-wrap justify-between my-2 gap-2'>
            {phone && (
              <h2 className='font-normal text-xs' style={{ color: themeColor }}>{phone}</h2>
            )}
            {email && (
              <h2 className='font-normal text-xs' style={{ color: themeColor }}>{email}</h2>
            )}
            {linkedin && (
              <a href={linkedin.startsWith('http') ? linkedin : `https://linkedin.com/in/${linkedin}`}
                 target="_blank" rel="noopener noreferrer"
                 className='font-normal text-xs underline' style={{ color: themeColor }}>
                LinkedIn
              </a>
            )}
            {github && (
              <a href={github.startsWith('http') ? github : `https://github.com/${github}`}
                 target="_blank" rel="noopener noreferrer"
                 className='font-normal text-xs underline' style={{ color: themeColor }}>
                GitHub
              </a>
            )}
            {Array.isArray(customContacts) && customContacts.map((c, i) => (
              <span key={i} className='font-normal text-xs' style={{ color: themeColor }}>{c.label}: {c.value}</span>
            ))}
        </div>
        
        <hr className='border-[1.5px] my-2'
          style={{
              borderColor: themeColor
          }}
        />
    </div>
  )
}

export default PersonalDetailPreview