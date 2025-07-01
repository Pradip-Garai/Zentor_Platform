import { Input } from '@/components/ui/input'
import React, { useContext, useEffect, useState } from 'react'
import { Rating } from '@smastrom/react-rating'
import '@smastrom/react-rating/style.css'
import { Button } from '@/components/ui/button'
import { LoaderCircle } from 'lucide-react'
import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import GlobalApi from '@/service/GlobalApi'
import { useParams } from 'next/navigation';
import { toast } from 'sonner'

function Skills() {
    const [skillsList, setSkillsList] = useState([{
        name: '',
        rating: 0
    }]);
    
    const { resumeId } = useParams();
    const [loading, setLoading] = useState(false);
    const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
   
    // Initialize from context only once on mount or resumeId change
    useEffect(() => {
        try {
            // Check if skills exist in the resumeInfo
            if (resumeInfo?.skills) {
                let parsedSkills = resumeInfo.skills;
                
                // Check if skills is a string that needs to be parsed
                if (typeof resumeInfo.skills === 'string') {
                    try {
                        parsedSkills = JSON.parse(resumeInfo.skills);
                    } catch (e) {
                        console.error("Failed to parse skills string:", e);
                        parsedSkills = [];
                    }
                }
                
                // Ensure it's an array
                if (Array.isArray(parsedSkills) && parsedSkills.length > 0) {
                    // Format each skill to ensure proper structure
                    const formattedSkills = parsedSkills.map(skill => ({
                        name: typeof skill.name === 'string' ? skill.name : '',
                        rating: typeof skill.rating === 'number' ? skill.rating : 0
                    }));
                    setSkillsList(formattedSkills);
                } else {
                    setSkillsList([{ name: '', rating: 0 }]);
                }
            }
        } catch (error) {
            console.error("Error processing skills from context:", error);
            setSkillsList([{ name: '', rating: 0 }]);
        }
    }, [resumeId]);
   
    const handleChange = (index, name, value) => {
        setSkillsList(prevList => {
            const newList = [...prevList];
            newList[index] = {
                ...newList[index],
                [name]: value
            };
            // Update context on every change
            setResumeInfo(prev => ({
                ...prev,
                skills: newList
            }));
            return newList;
        });
    };

    const AddNewSkills = () => {
        setSkillsList(prevList => [...prevList, {
            name: '',
            rating: 0 
        }]);
    };

    const RemoveSkills = () => {
        if (skillsList.length <= 1) return;
        setSkillsList(prevList => prevList.slice(0, -1));
    };

    // We'll update the context only when saving, not on every change
    // This prevents the infinite update loop

    const onSave = () => {
        if (!resumeId) {
            toast('Cannot save: Missing resume ID');
            return;
        }

        setLoading(true);

        try {
            // Filter out skills with empty names
            const validSkills = skillsList.filter(skill => 
                skill && typeof skill.name === 'string' && skill.name.trim() !== ''
            ).map(skill => ({
                name: String(skill.name || '').trim(),
                rating: Number(skill.rating) || 0
            }));
            
            // Check if we have any valid skills
            if (validSkills.length === 0) {
                toast('Please add at least one skill with a name');
                setLoading(false);
                return;
            }

            // Format data exactly as the API expects
            const data = {
                data: {
                    skills: validSkills
                }
            };

            console.log("Sending skills data:", JSON.stringify(data));
            
            // Update the resumeInfo context with the new skills
            setResumeInfo(prev => ({
                ...prev,
                skills: validSkills
            }));
            
            GlobalApi.UpdateResumeDetail(resumeId, data)
                .then(resp => {
                    console.log("Skills saved successfully:", resp);
                    setLoading(false);
                    toast('Skills updated successfully!');
                })
                .catch(err => {
                    console.error('Error saving skills:', err);
                    setLoading(false);
                    toast('Failed to update skills. Please try again.');
                });
        } catch (error) {
            console.error('Error preparing skills data:', error);
            setLoading(false);
            toast('An error occurred while processing the skills data.');
        }
    };

    return (
        <div className='p-5 shadow-lg rounded-lg border-t-primary border-t-4 mt-10'>
            <h2 className='font-bold text-lg'>Skills</h2>
            <p>Add Your top professional key skills</p>

            <div>
                {skillsList.map((item, index) => (
                    <div key={index} className='flex justify-between mb-2 border rounded-lg p-3'>
                        <div>
                            <label className='text-xs'>Name</label>
                            <Input 
                                className="w-full"
                                value={item.name || ''}
                                onChange={(e) => handleChange(index, 'name', e.target.value)}
                            />
                        </div>
                        <Rating 
                            style={{ maxWidth: 120 }} 
                            value={item.rating || 0} 
                            onChange={(v) => handleChange(index, 'rating', v)}
                        />
                    </div>
                ))}
            </div>
            <div className='flex justify-between'>
                <div className='flex gap-2'>
                    <Button variant="outline" onClick={AddNewSkills} className="text-primary">
                        + Add More Skill
                    </Button>
                    <Button 
                        variant="outline" 
                        onClick={RemoveSkills} 
                        className="text-primary"
                        disabled={skillsList.length <= 1}
                    >
                        - Remove
                    </Button>
                </div>
                <Button disabled={loading} onClick={onSave}>
                    {loading ? <LoaderCircle className='animate-spin' /> : 'Save'}    
                </Button>
            </div>
        </div>
    );
}

export default Skills;