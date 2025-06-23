"use client";
import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation';
import FormSection from '../../components/FormSection';
import ResumePreview from '../../components/ResumePreview';
import { ResumeInfoContext, getDefaultResumeInfo } from '@/context/ResumeInfoContext';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import '@/lib/firebase';

function EditResume() {
    const params = useParams();
    const resumeId = params?.resumeId;
    const [resumeInfo, setResumeInfo] = useState({
        title: 'Untitled Resume',
        personalDetails: {
            firstName: '',
            lastName: '',
            jobTitle: '',
            address: '',
            phone: '',
            email: '',
            linkedin: '',
            portfolio: ''
        },
        summery: '',
        experience: [],
        education: [],
        skills: [],
        themeColor: '#9f5bff',
    });
    const db = getFirestore();

    useEffect(() => {
        if (resumeId) {
            GetResumeInfo();
        }
        // eslint-disable-next-line
    }, [resumeId]);

    const GetResumeInfo = async () => {
        if (!resumeId) {
            console.error("No resumeId provided");
            return;
        }
        try {
            const docRef = doc(db, 'resumes', resumeId);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const data = docSnap.data();
                const resumeData = {
                    title: data.title || 'Untitled Resume',
                    personalDetails: {
                        firstName: data.personalDetails?.firstName || '',
                        lastName: data.personalDetails?.lastName || '',
                        jobTitle: data.personalDetails?.jobTitle || '',
                        email: data.personalDetails?.email || '',
                        phone: data.personalDetails?.phone || '',
                        address: data.personalDetails?.address || '',
                        linkedin: data.personalDetails?.linkedin || '',
                        portfolio: data.personalDetails?.portfolio || ''
                    },
                    summery: data.summery || '',
                    experience: Array.isArray(data.experience) ? data.experience : [],
                    education: Array.isArray(data.education) ? data.education : [],
                    skills: Array.isArray(data.skills) ? data.skills : [],
                    themeColor: data.themeColor || '#9f5bff',
                    _id: docSnap.id,
                    resumeId: data.resumeId || ''
                };
                setResumeInfo(resumeData);
            } else {
                console.error("No such resume!");
            }
        } catch (error) {
            console.error("Error fetching resume:", error);
        }
    };

    return (
        <div>
            <ResumeInfoContext.Provider value={{ resumeInfo, setResumeInfo }}>
                <div className='grid mt-15 bg-black/80 grid-cols-1 md:grid-cols-2 '>
                    <div className='p-3'>
                        <FormSection />
                    </div>
                    <div className='p-3'>
                        <ResumePreview />
                    </div>
                </div>
            </ResumeInfoContext.Provider>
        </div>
    )
}

export default EditResume