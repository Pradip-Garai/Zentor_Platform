import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ResumeInfoContext } from '@/context/ResumeInfoContext'
import { LoaderCircle } from 'lucide-react';
import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { getFirestore, doc, updateDoc } from 'firebase/firestore';
import '@/lib/firebase';

function PersonalDetail({ enabledNext }) {
    const params = useParams();
    const resumeId = params?.resumeId;
    const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        jobTitle: '',
        address: '',
        phone: '',
        email: '',
        linkedin: '',
        github: '',
        portfolio: '',
        customContacts: [] // array of { label, value }
    });
    const [loading, setLoading] = useState(false);
    const db = getFirestore();

    useEffect(() => {
        if (resumeInfo?.personalDetails) {
            const personalDetails = {
                firstName: resumeInfo.personalDetails.firstName || '',
                lastName: resumeInfo.personalDetails.lastName || '',
                jobTitle: resumeInfo.personalDetails.jobTitle || '',
                address: resumeInfo.personalDetails.address || '',
                phone: resumeInfo.personalDetails.phone || '',
                email: resumeInfo.personalDetails.email || '',
                linkedin: resumeInfo.personalDetails.linkedin || '',
                github: resumeInfo.personalDetails.github || '',
                portfolio: resumeInfo.personalDetails.portfolio || '',
                customContacts: resumeInfo.personalDetails.customContacts || []
            };
            setFormData(personalDetails);
        }
    }, [resumeId, resumeInfo?.personalDetails]);

    const handleInputChange = (e) => {
        enabledNext(true);
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Update context live for preview
        setResumeInfo(prev => ({
            ...prev,
            personalDetails: {
                ...prev.personalDetails,
                [name]: value
            }
        }));
    };

    const handleAddContactField = () => {
        setFormData(prev => ({
            ...prev,
            customContacts: [...(prev.customContacts || []), { label: '', value: '' }]
        }));
        setResumeInfo(prev => ({
            ...prev,
            personalDetails: {
                ...prev.personalDetails,
                customContacts: [...((prev.personalDetails?.customContacts) || []), { label: '', value: '' }]
            }
        }));
    };

    const handleCustomContactChange = (idx, field, value) => {
        const updatedContacts = formData.customContacts.map((c, i) =>
            i === idx ? { ...c, [field]: value } : c
        );
        setFormData(prev => ({ ...prev, customContacts: updatedContacts }));
        setResumeInfo(prev => ({
            ...prev,
            personalDetails: {
                ...prev.personalDetails,
                customContacts: updatedContacts
            }
        }));
    };

    const onSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        const personalDetails = {
            firstName: formData.firstName || '',
            lastName: formData.lastName || '',
            jobTitle: formData.jobTitle || '',
            address: formData.address || '',
            phone: formData.phone || '',
            email: formData.email || '',
            linkedin: formData.linkedin || '',
            github: formData.github || '',
            portfolio: formData.portfolio || ''
        };
        setResumeInfo(prev => ({
            ...prev,
            personalDetails: personalDetails
        }));
        if (resumeId) {
            try {
                await updateDoc(doc(db, 'resumes', resumeId), { personalDetails });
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
                        value={formData.firstName}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Last Name</label>
                    <Input
                        name='lastName'
                        value={formData.lastName}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Job Title</label>
                    <Input
                        name='jobTitle'
                        value={formData.jobTitle}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Address</label>
                    <Input
                        name='address'
                        value={formData.address}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Phone</label>
                    <Input
                        name='phone'
                        value={formData.phone}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Email</label>
                    <Input
                        name='email'
                        value={formData.email}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>LinkedIn</label>
                    <Input
                        name='linkedin'
                        value={formData.linkedin}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>GitHub</label>
                    <Input
                        name='github'
                        value={formData.github}
                        onChange={handleInputChange}
                    />
                </div>
                <div>
                    <label>Portfolio Website</label>
                    <Input
                        name='portfolio'
                        value={formData.portfolio}
                        onChange={handleInputChange}
                    />
                </div>

                {formData.customContacts && formData.customContacts.map((c, idx) => (
                    <div key={idx} className="col-span-full">
                        <label className="block mb-1 ml-1 text-white">{c.label || 'Custom Contact'}</label>
                        <Input
                            className="w-full"
                            placeholder="Value or URL"
                            value={c.value}
                            onChange={e => handleCustomContactChange(idx, 'value', e.target.value)}
                        />
                        <Input
                            className="w-full mt-2"
                            placeholder="Label (e.g. Twitter)"
                            value={c.label}
                            onChange={e => handleCustomContactChange(idx, 'label', e.target.value)}
                        />
                    </div>
                ))}

                <div className="col-span-full flex justify-between items-center mt-2">
                    <Button type="button" variant="outline" onClick={handleAddContactField}>
                        + Add Contact Field
                    </Button>
                    <Button
                        disabled={loading}
                        onClick={onSave}
                    >
                        {loading ? <LoaderCircle className='animate-spin' /> : 'Save'}
                    </Button>
                </div>
            </form>
        </div>
    )
}

export default PersonalDetail