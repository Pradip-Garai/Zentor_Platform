import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import { LoaderCircle } from 'lucide-react';
import React, { useContext, useState } from 'react'
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { getFirestore, doc, updateDoc } from 'firebase/firestore';
import '@/lib/firebase';

function PersonalDetail({ enabledNext }) {
    const params = useParams();
    const resumeId = params?.resumeId;
    const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
    const [loading, setLoading] = useState(false);
    const db = getFirestore();

    const handleInputChange = (e) => {
        enabledNext(true);
        const { name, value } = e.target;
        console.log(`PersonalDetail: Input change - Name: ${name}, Value: ${value}`);
        
        // Directly update the personalDetails in the context
        setResumeInfo(prev => ({
            ...prev,
            personalDetails: {
                ...(prev.personalDetails || {}), // Ensure personalDetails object exists
                [name]: value
            }
        }));
        console.log("PersonalDetail: resumeInfo context updated via handleInputChange");
    };

    const handleAddContactField = () => {
        // Update context directly for custom contacts
        setResumeInfo(prev => ({
            ...prev,
            personalDetails: {
                ...(prev.personalDetails || {}),
                customContacts: [...((prev.personalDetails?.customContacts) || []), { label: '', value: '' }]
            }
        }));
    };

    const handleCustomContactChange = (idx, field, value) => {
        const updatedContacts = (resumeInfo.personalDetails?.customContacts || []).map((c, i) =>
            i === idx ? { ...c, [field]: value } : c
        );
        // Update context directly for custom contacts
        setResumeInfo(prev => ({
            ...prev,
            personalDetails: {
                ...(prev.personalDetails || {}),
                customContacts: updatedContacts
            }
        }));
    };

    const onSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        // Use personalDetails directly from context for saving
        const personalDetailsToSave = resumeInfo.personalDetails || {};
        console.log("PersonalDetail: Data prepared for save:", personalDetailsToSave);
        
        // No need to update context here, as handleInputChange already does it
        // setResumeInfo(prev => ({ ... }));

        if (resumeId) {
            try {
                await updateDoc(doc(db, 'resumes', resumeId), { personalDetails: personalDetailsToSave });
                setLoading(false);
                toast('Personal details saved successfully!');
            } catch (error) {
                console.error("Error updating personal details:", error);
                setLoading(false);
                toast('Failed to update personal details. Please try again.');
            }
        } else {
            setLoading(false);
            toast('Resume ID not found.');
        }
    };

    // Ensure personalDetails is available for rendering, use empty object as fallback
    const currentPersonalDetails = resumeInfo?.personalDetails || {};

    return loading ? (
        <div className="flex items-center justify-center min-h-[200px]">
            <LoaderCircle className="animate-spin w-10 h-10 text-primary" />
            <span className="ml-3 text-lg font-medium">Saving...</span>
        </div>
    ) : (
        <div className='p-5 bg-card shadow-lg rounded-lg border-t-primary border-t-4 mt-10'>
            <h2 className='font-bold'>Personal Detail</h2>
            <p>Looks like we need your personal details</p>
            <form className='grid grid-cols-1 md:grid-cols-2 gap-3 mt-5'>
                <div>
                    <label>First Name</label>
                    <Input
                        name='firstName'
                        value={currentPersonalDetails.firstName || ''}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Last Name</label>
                    <Input
                        name='lastName'
                        value={currentPersonalDetails.lastName || ''}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Job Title</label>
                    <Input
                        name='jobTitle'
                        value={currentPersonalDetails.jobTitle || ''}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Address</label>
                    <Input
                        name='address'
                        value={currentPersonalDetails.address || ''}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Phone</label>
                    <Input
                        name='phone'
                        value={currentPersonalDetails.phone || ''}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Email</label>
                    <Input
                        name='email'
                        value={currentPersonalDetails.email || ''}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>LinkedIn</label>
                    <Input
                        name='linkedin'
                        value={currentPersonalDetails.linkedin || ''}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>GitHub</label>
                    <Input
                        name='github'
                        value={currentPersonalDetails.github || ''}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Portfolio</label>
                    <Input
                        name='portfolio'
                        value={currentPersonalDetails.portfolio || ''}
                        onChange={handleInputChange}
                    />
                </div>
                {/* Render custom contact fields */}
                {Array.isArray(currentPersonalDetails.customContacts) && currentPersonalDetails.customContacts.map((contact, index) => (
                    <div key={index} className='grid grid-cols-2 gap-2'>
                        <Input
                            placeholder='Label (e.g., Twitter)'
                            value={contact.label || ''}
                            onChange={(e) => handleCustomContactChange(index, 'label', e.target.value)}
                        />
                        <Input
                            placeholder='Value (e.g., @mytwitter)'
                            value={contact.value || ''}
                            onChange={(e) => handleCustomContactChange(index, 'value', e.target.value)}
                        />
                    </div>
                ))}
                <div>
                    <Button type="button" onClick={handleAddContactField}>Add Custom Contact</Button>
                </div>
            </form>
            <div className='flex justify-end mt-3'>
                <Button onClick={onSave} disabled={loading}>
                    {loading ? <LoaderCircle className='animate-spin' /> : 'Save'}
                </Button>
            </div>
        </div>
    );
}

export default PersonalDetail;