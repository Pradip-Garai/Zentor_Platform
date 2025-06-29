import React from 'react'

function SkillsPreview({resumeInfo}) {
  console.log("SkillsPreview rendering with:", resumeInfo?.skills);
  
  // Helper function to process skills data
  const getSkills = () => {
    try {
      if (!resumeInfo) {
        console.warn("No resumeInfo provided to SkillsPreview");
        return [];
      }
      
      let skills = resumeInfo?.skills || [];
      console.log("Skills before processing:", skills);
      
      // Handle string format if needed
      if (typeof skills === 'string') {
        try {
          skills = JSON.parse(skills);
          console.log("Parsed skills from string:", skills);
        } catch (e) {
          console.error("Failed to parse skills string:", e);
          return [];
        }
      }
      
      // Ensure it's an array
      if (!Array.isArray(skills)) {
        console.warn("Skills is not an array:", skills);
        return [];
      }
      
      // Filter valid skills
      const validSkills = skills.filter(skill => skill && typeof skill === 'object' && skill.name);
      console.log("Valid skills after filtering:", validSkills);
      return validSkills;
    } catch (error) {
      console.error("Error processing skills for preview:", error);
      return [];
    }
  };

  const skills = getSkills();
  
  if (!skills || skills.length === 0) {
    console.warn("No valid skills to display");
    return null;
  }

  const themeColor = resumeInfo?.themeColor || '#9f5bff';

  return (
    <div className='my-6' style={{ color: themeColor }}>
      <h2 className='text-center font-bold text-sm mb-2'
        style={{
          color: themeColor
        }}
      >Skills</h2>
      <hr style={{
        borderColor: themeColor
      }} />

      {skills.length > 0 ? (
        <div className='grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 my-4'>
          {skills.map((skill, index) => (
            <div key={index} className='flex items-center gap-4'>
              <h2 className='text-xs font-medium w-24'>{skill.name}</h2>
              <div className='h-2 bg-gray-200 w-full rounded-full'>
                <div className='h-2 rounded-full'
                  style={{
                    backgroundColor: resumeInfo?.themeColor || '#000000',
                    width: (Number(skill.rating) || 0) * 20 + '%'
                  }}
                >
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-center text-gray-400 my-2">No skills added yet</p>
      )}
    </div>
  )
}

export default SkillsPreview