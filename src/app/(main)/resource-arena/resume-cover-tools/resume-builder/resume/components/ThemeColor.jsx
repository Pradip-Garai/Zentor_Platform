import React, { useContext, useState, useEffect } from 'react'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"
import { Button } from '@/components/ui/button'
import { LayoutGrid } from 'lucide-react'
import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import { useParams } from 'next/navigation';
import { toast } from 'sonner'
import { getFirestore, doc, updateDoc } from 'firebase/firestore';
import '@/lib/firebase';

function ThemeColor() {
    const colors = [
        "#000000", // Black
        "#FFFFFF", // White
        "#FF5733", // Red
        "#33FF57", // Green
        "#3357FF", // Blue
        "#F1C40F", // Yellow
        "#9B59B6", // Purple
        "#E74C3C", // Light Red
        "#E67E22", // Orange
        "#1ABC9C", // Teal
    ]

    const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
    const [selectedColor, setSelectedColor] = useState(null);
    const params = useParams();
    const resumeId = params?.resumeId;
    const db = getFirestore();

    // Initialize selectedColor from resumeInfo when component mounts or resumeInfo changes
    useEffect(() => {
        if (resumeInfo?.themeColor) {
            setSelectedColor(resumeInfo.themeColor);
        }
    }, [resumeInfo?.themeColor]);
    
    const onColorSelect = async (color) => {
        // Only update if the color is different
        if (color === selectedColor) return;
        
        setSelectedColor(color);
        
        // Update the context
        setResumeInfo(prevInfo => ({
            ...prevInfo,
            themeColor: color
        }));
        
        // Save to Firestore if we have a resumeId
        if (resumeId) {
            try {
                await updateDoc(doc(db, 'resumes', resumeId), { themeColor: color });
                toast('Theme Color Updated');
            } catch (error) {
                console.error("Error updating theme color:", error);
                toast('Failed to update theme color');
            }
        }
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" size="sm" 
                    className="flex gap-2"> <LayoutGrid/> Theme</Button>
            </PopoverTrigger>
            <PopoverContent>
                <h2 className='mb-2 text-sm font-bold'>Select Theme Color</h2>    
                <div className='grid grid-cols-5 gap-3'>
                    {colors.map((item, index) => (
                        <div 
                            key={index}
                            onClick={() => onColorSelect(item)}
                            className={`h-5 w-5 rounded-full cursor-pointer
                            hover:border-black border
                            ${selectedColor === item ? 'border border-black' : ''}
                            `}
                            style={{
                                background: item
                            }}>
                        </div>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}

export default ThemeColor;