import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import { LoaderCircle } from 'lucide-react'
import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'next/navigation';
import GlobalApi from '@/service/GlobalApi'
import { toast } from 'sonner'

function Education() {
  const [loading, setLoading] = useState(false);
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const params = useParams();
  const [educationalList, setEducationalList] = useState([
    {
      universityName: '',
      degree: '',
      major: '',
      startDate: '',
      endDate: '',
      description: ''
    }
  ]);  // Initialize education list from context only once on mount or resumeId change
  useEffect(() => {
    try {
      if (resumeInfo?.education && Array.isArray(resumeInfo.education) && resumeInfo.education.length > 0) {
        // Deep copy to avoid reference issues
        const educationData = JSON.parse(JSON.stringify(resumeInfo.education));
        setEducationalList(educationData);
        console.log("Initialized education list:", educationData);
      } else {
        // If no education data is found, keep the default empty one
        console.log("No education data found in context, using default");
      }
    } catch (error) {
      console.error("Error initializing education data:", error);
      // Keep the default initialization if there's an error
    }
  }, [params.resumeId]);
    const handleChange = (event, index) => {
    const { name, value } = event.target;
    
    // Add debugging to identify issues with specific fields
    console.log(`Changing ${name} to ${value} at index ${index}`);
    
    setEducationalList(prevList => {
      // Guard against invalid index
      if (index < 0 || index >= prevList.length) {
        console.error(`Education item at index ${index} doesn't exist (list length: ${prevList.length})`);
        return prevList;
      }
      
      const newList = [...prevList];
      newList[index] = {
        ...newList[index],
        [name]: value
      };
      
      console.log(`Updated education list:`, newList);
      // Update context on every change
      setResumeInfo(prev => ({
        ...prev,
        education: newList
      }));
      return newList;
    });
  };

  const AddNewEducation = () => {
    console.log("Adding new education entry");
    setEducationalList(prevList => [
      ...prevList,
      {
        universityName: '',
        degree: '',
        major: '',
        startDate: '',
        endDate: '',
        description: ''
      }
    ]);
  };
  
  const RemoveEducation = () => {
    if (educationalList.length <= 1) {
      toast('You need at least one education entry');
      return;
    }
    
    console.log("Removing last education entry");
    setEducationalList(prevList => prevList.slice(0, -1));
  };
    const onSave = () => {
    if (!params.resumeId) {
      toast('Cannot save: Missing resume ID');
      return;
    }
    
    setLoading(true);
    
    try {
      // Clean and format the data
      const cleanEducation = educationalList.map(({ id, ...item }) => ({
        universityName: item.universityName || '',
        degree: item.degree || '',
        major: item.major || '',
        startDate: item.startDate || '',
        endDate: item.endDate || '',
        description: item.description || ''
      }));
      
      // First update the context - this ensures the preview updates even if API call fails
      setResumeInfo(prev => ({
        ...prev,
        education: cleanEducation
      }));
      
      const data = {
        data: {
          education: cleanEducation
        }
      };
      
      console.log("Sending education data:", JSON.stringify(data));

      GlobalApi.UpdateResumeDetail(params.resumeId, data)
        .then(resp => {
          console.log("Education update response:", resp);
          setLoading(false);
          toast('Education details updated successfully!');
          
          // Update with response data if available
          if (resp?.data?.data?.education) {
            setEducationalList(resp.data.data.education);
          }
        })
        .catch(error => {
          console.error("Error updating education:", error);
          setLoading(false);
          toast('Failed to update education details. Please try again!');
        });
    } catch (error) {
      console.error("Error preparing education data:", error);
      setLoading(false);
      toast('An error occurred while processing the education data.');
    }
  };
  // We'll update the context only when saving, not on every change
  // This prevents the infinite update loop
  
  return (
    <div className='p-5 shadow-lg rounded-lg border-t-primary border-t-4 mt-10'>
      <h2 className='font-bold text-lg'>Education</h2>
      <p>Add Your educational details</p>

      <div>
        {educationalList.map((item, index) => (
          <div key={index}>
            <div className='grid grid-cols-2 gap-3 border p-3 my-5 rounded-lg'>
              <div className='col-span-2'>
                <label>University Name</label>
                <Input 
                  name="universityName" 
                  onChange={(e) => handleChange(e, index)}
                  value={item.universityName || ''}
                />
              </div>
              <div>
                <label>Degree</label>
                <Input 
                  name="degree" 
                  onChange={(e) => handleChange(e, index)}
                  value={item.degree || ''} 
                />
              </div>
              <div>
                <label>Major</label>
                <Input 
                  name="major" 
                  onChange={(e) => handleChange(e, index)}
                  value={item.major || ''} 
                />
              </div>
              <div>
                <label>Start Date</label>
                <Input 
                  type="date" 
                  name="startDate" 
                  onChange={(e) => handleChange(e, index)}
                  value={item.startDate || ''} 
                />
              </div>
              <div>
                <label>End Date</label>
                <Input 
                  type="date" 
                  name="endDate"
                  onChange={(e) => handleChange(e, index)}
                  value={item.endDate || ''} 
                />
              </div>
              <div className='col-span-2'>
                <label>Description</label>
                <Textarea 
                  name="description" 
                  onChange={(e) => handleChange(e, index)}
                  value={item.description || ''} 
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className='flex justify-between'>
        <div className='flex gap-2'>
          <Button variant="outline" onClick={AddNewEducation} className="text-primary"> + Add More Education</Button>
          <Button 
            variant="outline" 
            onClick={RemoveEducation} 
            className="text-primary"
            disabled={educationalList.length <= 1}
          > - Remove</Button>
        </div>
        <Button disabled={loading} onClick={onSave}>
          {loading ? <LoaderCircle className='animate-spin' /> : 'Save'}    
        </Button>
      </div>
    </div>
  );
}

export default Education;