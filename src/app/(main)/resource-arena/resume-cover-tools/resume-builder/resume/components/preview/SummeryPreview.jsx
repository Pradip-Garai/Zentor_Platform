import React from 'react'

function SummeryPreview({resumeInfo}) {
  console.log("SummeryPreview rendering with:", resumeInfo?.summery);
  
  if (!resumeInfo || !resumeInfo.summery) {
    return null;
  }
  
  return (
    <div className="my-4">
      <h2 className='text-center font-bold text-sm mb-2'
        style={{
          color: resumeInfo?.themeColor || '#9f5bff'
        }}
      >Professional Summary</h2>
      <hr style={{
        borderColor: resumeInfo?.themeColor || '#9f5bff'
      }} />
      <p className='text-xs mt-2'>
        {resumeInfo.summery}
      </p>
    </div>
  )
}

export default SummeryPreview