import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import { LoaderCircle, PlusCircle, Trash } from 'lucide-react'
import React, { useContext, useState } from 'react'
import { useParams } from 'next/navigation'
import { toast } from 'sonner'
import { getFirestore, doc, updateDoc } from 'firebase/firestore'
import '@/lib/firebase'

function Projects({ enabledNext }) {
    const params = useParams();
    const resumeId = params?.resumeId;
    const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
    const [loading, setLoading] = useState(false);
    const db = getFirestore();

    // Initialize projects from context or with an empty array
    const [projectsList, setProjectsList] = useState(resumeInfo?.projects || []);

    // Update local state and context when input changes
    const handleInputChange = (index, name, value) => {
        enabledNext(true);
        const newProjectsList = projectsList.map((project, i) => {
            if (i === index) {
                return { ...project, [name]: value };
            }
            return project;
        });
        setProjectsList(newProjectsList);
        setResumeInfo(prev => ({
            ...prev,
            projects: newProjectsList
        }));
    };

    // Add a new project entry
    const AddNewProject = () => {
        setProjectsList([...projectsList, { projectName: '', technologiesUsed: '', description: '', projectUrl: '' }]);
        enabledNext(true);
    };

    // Remove a project entry
    const RemoveProject = (index) => {
        const newProjectsList = projectsList.filter((_, i) => i !== index);
        setProjectsList(newProjectsList);
        setResumeInfo(prev => ({
            ...prev,
            projects: newProjectsList
        }));
        enabledNext(true);
    };

    // Save projects to Firebase
    const onSave = async () => {
        setLoading(true);
        if (resumeId) {
            try {
                await updateDoc(doc(db, 'resumes', resumeId), {
                    projects: projectsList
                });
                setLoading(false);
                toast('Projects updated successfully!');
            } catch (error) {
                console.error("Error updating projects:", error);
                setLoading(false);
                toast('Failed to update projects. Please try again.');
            }
        } else {
            setLoading(false);
            toast('Resume ID not found.');
        }
    };

    return (
        <div className='p-5 shadow-lg rounded-lg border-t-primary border-t-4 mt-10'>
            <h2 className='font-bold text-lg'>Projects</h2>
            <p>Add your projects to showcase your skills and experience.</p>

            <div>
                {projectsList.map((project, index) => (
                    <div key={index} className='grid grid-cols-1 md:grid-cols-2 gap-3 border p-3 rounded-lg my-5'>
                        <div>
                            <label className='text-xs'>Project Name</label>
                            <Input
                                type='text'
                                value={project.projectName}
                                onChange={(e) => handleInputChange(index, 'projectName', e.target.value)}
                            />
                        </div>
                        <div>
                            <label className='text-xs'>Technologies Used</label>
                            <Input
                                type='text'
                                value={project.technologiesUsed}
                                onChange={(e) => handleInputChange(index, 'technologiesUsed', e.target.value)}
                            />
                        </div>
                        <div className='md:col-span-2'>
                            <label className='text-xs'>Description</label>
                            <Textarea
                                value={project.description}
                                onChange={(e) => handleInputChange(index, 'description', e.target.value)}
                            />
                        </div>
                        <div className='md:col-span-2'>
                            <label className='text-xs'>Project URL</label>
                            <Input
                                type='text'
                                value={project.projectUrl}
                                onChange={(e) => handleInputChange(index, 'projectUrl', e.target.value)}
                            />
                        </div>
                        <div className='md:col-span-2 flex justify-end'>
                            <Button variant='outline' size='sm' onClick={() => RemoveProject(index)}>
                                <Trash className='w-4 h-4 mr-2' /> Remove
                            </Button>
                        </div>
                    </div>
                ))}
            </div>

            <Button size='sm' className='mt-3' onClick={AddNewProject}>
                <PlusCircle className='w-4 h-4 mr-2' /> Add New Project
            </Button>

            <div className='flex justify-end mt-3'>
                <Button onClick={onSave} disabled={loading}>
                    {loading ? <LoaderCircle className='animate-spin' /> : 'Save'}
                </Button>
            </div>
        </div>
    );
}

export default Projects;
