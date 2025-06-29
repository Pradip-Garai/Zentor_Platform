"use client";
import Header from '@/components/header'
import { Button } from '@/components/ui/button'
import { ResumeInfoContext, ResumeInfoProvider } from '@/context/ResumeInfoContext'
import ResumePreview from '@/app/(main)/resource-arena/resume-cover-tools/resume-builder/resume/components/ResumePreview'
import React, { useEffect, useRef, useState, useContext } from 'react'
import { useParams } from 'next/navigation'
import GlobalApi from '@/service/GlobalApi'
import { toast } from 'sonner'
import { Download } from 'lucide-react'
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

function ViewResume() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { resumeId } = useParams();
    const resumeRef = useRef(null);
    const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);

    useEffect(() => {
        console.log("ViewResume component mounted/updated with resumeId:", resumeId);
        if (resumeId) {
            GetResumeInfo();
        }
    }, [resumeId]);

    // Add this useEffect to log resumeInfo whenever it changes
    useEffect(() => {
        console.log("page.jsx: resumeInfo state updated:", resumeInfo);
        if (resumeInfo?.personalDetails) {
            console.log("page.jsx: Personal Details in resumeInfo:", resumeInfo.personalDetails);
        }
    }, [resumeInfo]);

    const GetResumeInfo = async () => {
        try {
            setLoading(true);
            setError(null);
            console.log("Fetching resume data for ID:", resumeId);
            
            const resp = await GlobalApi.GetResumeById(resumeId);
            console.log("Resume data from API (full response):", JSON.stringify(resp, null, 2));
            console.log("Type of resp:", typeof resp);
            console.log("Does resp have data property:", !!resp?.data);
            console.log("Does resp.data have data property:", !!resp?.data?.data);
            
            // Removed the check that was causing the error here
            // if (!resp?.data?.data) {
            //     throw new Error('Invalid API response format');
            // }
            
            // Create a deep copy to avoid reference issues
            // Use the data directly from resp.data as GlobalApi is now ensuring the structure
            const data = JSON.parse(JSON.stringify(resp.data.data));
            console.log("Extracted data object:", data);
            
            // Ensure all required sections exist with proper structure
            const validatedData = {
                title: data.title || 'Untitled Resume',
                themeColor: data.themeColor || '#9f5bff',
                personalDetails: data.personalDetails ? { // Check if personalDetails exists
                    firstName: data.personalDetails.firstName || 'Your',
                    lastName: data.personalDetails.lastName || 'Name',
                    jobTitle: data.personalDetails.jobTitle || 'Your Job Title',
                    address: data.personalDetails.address || 'Your Address',
                    phone: data.personalDetails.phone || 'Your Phone Number',
                    email: data.personalDetails.email || 'your.email@example.com',
                    linkedin: data.personalDetails.linkedin || 'linkedin.com/yourprofile',
                    portfolio: data.personalDetails.portfolio || 'yourportfolio.com'
                } : { // Fallback for the entire personalDetails object
                    firstName: 'Your',
                    lastName: 'Name',
                    jobTitle: 'Your Job Title',
                    address: 'Your Address',
                    phone: 'Your Phone Number',
                    email: 'your.email@example.com',
                    linkedin: 'linkedin.com/yourprofile',
                    portfolio: 'yourportfolio.com'
                },
                summery: data.summery || '',
                experience: Array.isArray(data.experience) ? data.experience : [],
                education: Array.isArray(data.education) ? data.education : [],
                skills: Array.isArray(data.skills) ? data.skills : [],
                projects: Array.isArray(data.projects) ? data.projects : [],
                achievements: Array.isArray(data.achievements) ? data.achievements : [],
                certifications: Array.isArray(data.certifications) ? data.certifications : []
            };

            console.log("Setting validated resume data:", validatedData);
            setResumeInfo(validatedData);
            console.log('page.jsx: resumeInfo state AFTER setResumeInfo (from fetch):', resumeInfo); // Added log
        } catch (err) {
            console.error("Error fetching resume in page.jsx:", err);
            console.log("Full error object in page.jsx catch:", err);
            setError(err.message);
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const HandleDownload = async () => {
        try {
            toast.info('Preparing your resume for download...');
            
            if (!resumeRef.current) {
                toast.error('Resume preview not available');
                return;
            }
            
            const resumeElement = resumeRef.current;
            
            // Give the browser a moment to render the content
            setTimeout(async () => {
                try {
                    console.log("Generating PDF from element:", resumeElement);
                    
                    const canvas = await html2canvas(resumeElement, {
                        scale: 2,
                        useCORS: true,
                        logging: true,
                        backgroundColor: '#ffffff'
                    });
                    
                    console.log("Canvas generated successfully");
                    
                    const imgData = canvas.toDataURL('image/png');
                    const pdf = new jsPDF('p', 'mm', 'a4');
                    
                    const pdfWidth = pdf.internal.pageSize.getWidth();
                    const pdfHeight = pdf.internal.pageSize.getHeight();
                    
                    // Calculate the aspect ratio to fit the PDF page
                    const canvasRatio = canvas.width / canvas.height;
                    const pageRatio = pdfWidth / pdfHeight;
                    
                    let imgWidth, imgHeight;
                    
                    if (canvasRatio > pageRatio) {
                        imgWidth = pdfWidth;
                        imgHeight = pdfWidth / canvasRatio;
                    } else {
                        imgHeight = pdfHeight;
                        imgWidth = pdfHeight * canvasRatio;
                    }
                    
                    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
                    
                    // Generate filename
                    const firstName = resumeInfo?.personalDetails?.firstName || '';
                    const lastName = resumeInfo?.personalDetails?.lastName || '';
                    const filename = `${firstName}_${lastName}_Resume.pdf`.replace(/\s+/g, '_') || 'resume.pdf';
                    
                    pdf.save(filename);
                    toast.success('Resume downloaded successfully!');
                } catch (error) {
                    console.error("Error generating PDF:", error);
                    toast.error("Error generating PDF. Falling back to print.");
                    window.print();
                }
            }, 1000);
        } catch (error) {
            console.error('Error starting download process:', error);
            toast.error('Failed to download resume. Falling back to print method.');
            window.print();
        }
    };

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="ml-3">Loading your resume...</p>
        </div>;
    }

    if (error) {
        return <div className="flex items-center justify-center min-h-screen text-red-500">Error: {error}</div>;
    }

    return (
        <ResumeInfoProvider>
            <div id="no-print">
                <Header />
                <div className='mb-6 mt-2 mx-10 md:mx-20 lg:mx-36'>
                    <h2 className='text-center text-2xl font-medium'>
                        Congrats! Your Ultimate AI generates Resume is ready!</h2>
                    <p className='text-center text-gray-400'>Now you are ready to download your resume and you can share unique 
                        resume url with your friends and family</p>
                    <div className='flex justify-center gap-4 my-10'>
                        <Button onClick={HandleDownload} className="flex items-center gap-2">
                            <Download className="w-4 h-4" /> Download
                        </Button>
                    </div>
                </div>
            </div>
            {/* This section will show in both view and print mode */}
            <div className="mx-auto max-w-4xl mb-12 pt-16" id="preview-container">
                <div ref={resumeRef} className="print-section" id="print-area">
                    <ResumePreview key={JSON.stringify(resumeInfo?.personalDetails)} />
                </div>
            </div>
        </ResumeInfoProvider>
    );
};

export default ViewResume;