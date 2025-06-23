import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import React, { useContext, useEffect, useState } from 'react'
import RichTextEditor from '../RichTextEditor'
import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import { useParams } from 'next/navigation';
import GlobalApi from '@/service/GlobalApi'
import { toast } from 'sonner'
import { LoaderCircle } from 'lucide-react'

const formField = {
    title: '',
    companyName: '',
    city: '',
    state: '',
    startDate: '',
    endDate: '',
    workSummery: '',
}

function Experience() {
    const [experinceList, setExperinceList] = useState([{...formField}]);  // Initialize with default empty form
    const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
    const params = useParams();
    const [loading, setLoading] = useState(false);
    
    // Initialize experience list from context when resumeId changes
    useEffect(() => {
        // Only run this effect when resumeId changes or on first mount
        try {
            if (params.resumeId && resumeInfo?.experience) {
                // Make sure we have an array with valid data
                if (Array.isArray(resumeInfo.experience) && resumeInfo.experience.length > 0) {
                    // Deep copy to avoid reference issues
                    const experienceData = JSON.parse(JSON.stringify(resumeInfo.experience));
                    setExperinceList(experienceData);
                    console.log("Initialized experience list:", experienceData);
                } else {
                    // Initialize with default empty form
                    setExperinceList([{...formField}]);
                    console.log("No experience data, initialized with default");
                }
            }
        } catch (error) {
            console.error("Error initializing experience data:", error);
            setExperinceList([{...formField}]); // Fallback to empty form
        }
    }, [params.resumeId]); // Only re-run if the resume ID changes
    
    const handleChange = (index, event) => {
        const { name, value } = event.target;
        
        // Add debugging to identify issues with specific fields
        console.log(`Changing ${name} to ${value} at index ${index}`);
        
        setExperinceList(prev => {
            // Guard against invalid index
            if (index < 0 || index >= prev.length) {
                console.error(`Experience item at index ${index} doesn't exist (list length: ${prev.length})`);
                return prev;
            }
            
            // Using map can be problematic if there are holes in the array
            // Let's use a more direct approach
            const newList = [...prev];
            newList[index] = {
                ...newList[index],
                [name]: value
            };
            
            console.log(`Updated experience list:`, newList);
            return newList;
        });
    };
    
    const handleRichTextEditor = (e, name, index) => {
        const value = e.target.value;
        
        console.log(`Changing rich text ${name} at index ${index}`);
        
        setExperinceList(prev => {
            // Guard against invalid index
            if (index < 0 || index >= prev.length) {
                console.error(`Experience item at index ${index} doesn't exist (list length: ${prev.length})`);
                return prev;
            }
            
            const newList = [...prev];
            newList[index] = {
                ...newList[index],
                [name]: value
            };
            return newList;
        });
    };
    
    const AddNewExperience = () => {
        setExperinceList(prev => {
            const newList = [...prev, { ...formField }];
            console.log("Added new experience field. Updated list:", newList);
            return newList;
        });
    };
    
    const RemoveExperience = () => {
        if (experinceList.length <= 1) {
            // Don't remove if it's the last item
            toast('You need at least one experience entry');
            return;
        }
        
        setExperinceList(prev => {
            const newList = prev.slice(0, -1);
            console.log("Removed last experience field. Updated list:", newList);
            return newList;
        });
    };

    const onSave = () => {
        if (!params.resumeId) {
            toast('Cannot update: Missing resume ID');
            return;
        }
        
        setLoading(true);
        
        try {
            // Clean and format the data before sending
            const cleanExperience = experinceList.map(({ id, ...rest }) => ({
                title: rest.title || '',
                companyName: rest.companyName || '',
                city: rest.city || '',
                state: rest.state || '',
                startDate: rest.startDate || '',
                endDate: rest.endDate || '',
                workSummery: rest.workSummery || ''
            }));
            
            // Update the context with the current experience data
            setResumeInfo(prev => ({
                ...prev,
                experience: cleanExperience
            }));
            
            const data = {
                data: {
                    experience: cleanExperience
                }
            };
            
            GlobalApi.UpdateResumeDetail(params.resumeId, data)
                .then(res => {
                    console.log("Experience update response:", res);
                    setLoading(false);
                    toast('Experience details updated successfully!');
                    
                    // Update state with response data if available
                    if (res?.data?.data?.experience) {
                        const updatedExperience = res.data.data.experience;
                        setExperinceList(updatedExperience);
                    }
                })
                .catch(error => {
                    console.error("Error updating experience:", error);
                    setLoading(false);
                    toast('Failed to update experience details. Please try again.');
                });
        } catch (error) {
            console.error("Error preparing experience data:", error);
            setLoading(false);
            toast('An error occurred while processing the experience data.');
        }
    };

    return (
        <div>
            <div className='p-5 shadow-lg rounded-lg border-t-primary border-t-4 mt-10'>
                <h2 className='font-bold text-lg'>Professional Experience</h2>
                <p>Add Your previous Job experience</p>
                <div>
                    {experinceList.map((item, index) => (
                        <div key={index}>
                            <div className='grid grid-cols-2 gap-3 border p-3 my-5 rounded-lg'>
                                <div>
                                    <label className='text-xs'>Position Title</label>
                                    <Input name="title"
                                        onChange={event => handleChange(index, event)}
                                        value={item.title || ''}
                                    />
                                </div>
                                <div>
                                    <label className='text-xs'>Company Name</label>
                                    <Input name="companyName"
                                        onChange={event => handleChange(index, event)}
                                        value={item.companyName || ''}
                                    />
                                </div>
                                <div>
                                    <label className='text-xs'>City</label>
                                    <Input name="city"
                                        onChange={event => handleChange(index, event)}
                                        value={item.city || ''}
                                    />
                                </div>
                                <div>
                                    <label className='text-xs'>State</label>
                                    <Input name="state"
                                        onChange={event => handleChange(index, event)}
                                        value={item.state || ''}
                                    />
                                </div>
                                <div>
                                    <label className='text-xs'>Start Date</label>
                                    <Input type="date"
                                        name="startDate"
                                        onChange={event => handleChange(index, event)}
                                        value={item.startDate || ''}
                                    />
                                </div>
                                <div>
                                    <label className='text-xs'>End Date</label>
                                    <Input type="date" name="endDate"
                                        onChange={event => handleChange(index, event)}
                                        value={item.endDate || ''}
                                    />
                                </div>
                                <div className='col-span-2'>
                                    <label className='text-xs'>Work Summary</label>
                                    <RichTextEditor
                                        index={index}
                                        defaultValue={item.workSummery || ''}
                                        onRichTextEditorChange={event => handleRichTextEditor(event, 'workSummery', index)} 
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className='flex justify-between mt-4'>
                    <div className='flex gap-2'>
                        <Button variant="outline" onClick={AddNewExperience} className="text-primary"> 
                            + Add More Experience
                        </Button>
                        <Button 
                            variant="outline" 
                            onClick={RemoveExperience} 
                            className="text-primary" 
                            disabled={experinceList.length <= 1}
                        > 
                            - Remove
                        </Button>
                    </div>
                    <Button disabled={loading} onClick={onSave}>
                        {loading ? <LoaderCircle className='animate-spin' /> : 'Save'}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default Experience;