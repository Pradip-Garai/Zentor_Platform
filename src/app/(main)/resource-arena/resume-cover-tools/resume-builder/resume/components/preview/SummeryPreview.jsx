import React from 'react'

function SummeryPreview({resumeInfo}) {
  const themeColor = resumeInfo?.themeColor || '#9f5bff';
  const summary = (resumeInfo && typeof resumeInfo.summery === 'string') ? resumeInfo.summery : '';
  const isEmpty = !summary || summary.trim() === '';

  return (
    <div className="my-4">
      <h2 className='text-center font-bold text-sm mb-2'
        style={{ color: themeColor }}
      >Professional Summary</h2>
      <hr style={{ borderColor: themeColor }} />
      <p className={`text-xs mt-2 ${isEmpty ? 'text-gray-300' : ''}`}
         style={isEmpty ? { color: '#e5e7eb' } : { color: '#222' }}>
        {isEmpty ? 'No summary provided.' : summary}
      </p>
    </div>
  )
}

export default SummeryPreview