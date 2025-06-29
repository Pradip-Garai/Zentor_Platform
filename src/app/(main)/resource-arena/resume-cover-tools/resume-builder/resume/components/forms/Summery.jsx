import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'next/navigation';
import GlobalApi from '@/service/GlobalApi';
import { Brain, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { AIChatSession } from '@/service/AIModal';

const prompt = "Job Title: {jobTitle} , Depends on job title give me list of  summery for 3 experience level, Mid Level and Freasher level in 3 -4 lines in array format, With summery and experience_level Field in JSON Format"

function Summery({ enabledNext }) {
    const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
    const [summery, setSummery] = useState('');
    const [loading, setLoading] = useState(false);
    const params = useParams();
    const [aiGeneratedSummeryList, setAiGenerateSummeryList] = useState();

    // Initialize summery from context when resumeId changes
    useEffect(() => {
        if (resumeInfo?.summery) {
            setSummery(resumeInfo.summery);
        }
    }, [params.resumeId]);

    const GenerateSummeryFromAI = async () => {
        setLoading(true);
        const PROMPT = prompt.replace('{jobTitle}', resumeInfo?.jobTitle || 'Software Developer');
        console.log(PROMPT);
        try {
            const result = await AIChatSession.sendMessage(PROMPT);
            const parsedResponse = JSON.parse(result.response.text());
            console.log("AI Response Parsed:", parsedResponse);
            
            // Validate if the parsed response is an array
            if (Array.isArray(parsedResponse)) {
                setAiGenerateSummeryList(parsedResponse);
            } else {
                console.error("AI response is not an array:", parsedResponse);
                toast.error("Failed to generate AI summary: Unexpected response format.");
                setAiGenerateSummeryList([]); // Clear previous suggestions if format is wrong
            }
            
        } catch (error) {
            console.error("Error generating AI summary:", error);
            toast.error("Failed to generate AI summary");
        } finally {
            setLoading(false);
        }
    };

    const onSave = (e) => {
        e.preventDefault();
       
        setLoading(true);
        
        // Update the context with the current summary
        setResumeInfo(prev => ({
            ...prev,
            summery: summery
        }));
        
        const data = {
            data: {
                summery: summery
            }
        };
        
        GlobalApi.UpdateResumeDetail(params?.resumeId, data)
            .then(resp => {
                console.log(resp);
                enabledNext(true);
                setLoading(false);
                toast("Details updated");
            })
            .catch(error => {
                console.error("Error saving summary:", error);
                setLoading(false);
                toast("Failed to update details");
            });
    };

    return (
        <div className='p-5 shadow-lg rounded-lg border-t-primary border-t-4 mt-10'>
            <h2 className='font-bold text-lg'>Professional Summary</h2>
            <p>Provide a concise overview of your professional background and key qualifications</p>

            <div className='flex justify-end gap-2'>
                <Button 
                    onClick={GenerateSummeryFromAI}
                    disabled={loading}
                    className='flex gap-2 mt-3 justify-center'>
                    {loading ? <LoaderCircle className='animate-spin' /> : <Brain />} 
                    Generate from AI
                </Button>
            </div>

            <Textarea
                className='mt-3'
                placeholder='Professional Summary'
                rows={10}
                value={summery || ''}
                onChange={(e) => setSummery(e.target.value)}
            />

            {aiGeneratedSummeryList && (
                <div className='mt-5'>
                    <h2 className='font-bold text-lg'>AI Generated Summery</h2>
                    {aiGeneratedSummeryList?.map((item, index) => (
                        <div key={index} className='p-3 rounded-lg border mb-3 hover:border-primary cursor-pointer'
                            onClick={() => setSummery(item.summery)}
                        >
                            <h2 className='font-bold'>{item.experience_level}</h2>
                            <p>{item.summery}</p>
                        </div>
                    ))}
                </div>
            )}

            <div className='flex justify-end mt-3'>
                <Button 
                    disabled={loading} 
                    onClick={onSave}>
                    {loading ? <LoaderCircle className='animate-spin' /> : 'Save'}
                </Button>
            </div>
        </div>
    );
}

export default Summery;