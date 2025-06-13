import Image from 'next/image'
import React from 'react'

const dashboard = () => {
  return (
    <div className='min-h-screen text-lg mt-30'>
        <div className='flex flex-col items-center justify-center space-y-4'>
            <Image src='https://avatars.githubusercontent.com/u/154874137?v=4' width={50} height={50} alt="User profile avatar"/>
        </div>
    </div>
  )
}

export default dashboard