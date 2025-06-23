"use client";
import Header from '@/components/header'
import { Button } from '@/components/ui/button'
import { ResumeInfoProvider } from '@/context/ResumeInfoContext'
import ResumePreview from '@/app/(main)/resource-arena/resume-cover-tools/resume-builder/resume/components/ResumePreview'
import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import GlobalApi from '@/service/GlobalApi'
import { RWebShare } from 'react-web-share';
import { toast } from 'sonner'
import { Download, Share } from 'lucide-react'
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

function ViewResume() {
    const [loading, setLoading] = useState(true);
    const { resumeId } = useParams();
    const resumeRef = useRef(null);

    useEffect(() => {
        console.log("ViewResume component mounted/updated with resumeId:", resumeId);
        if (resumeId) {
            GetResumeInfo();
        }
    }, [resumeId]);

    const GetResumeInfo = async () => {
        try {
            setLoading(true);
            console.log("Fetching resume data for ID:", resumeId);
            
            const resp = await GlobalApi.GetResumeById(resumeId);
            console.log("Resume data from API (full response):", JSON.stringify(resp, null, 2));
            
            if (!resp?.data?.data) {
                console.error("Invalid API response format:", resp);
                toast.error('Failed to load resume data');
                setLoading(false);
                return;
            }
            
            // Create a deep copy to avoid reference issues
            const data = JSON.parse(JSON.stringify(resp.data.data));
            console.log("Extracted data object:", data);
            
            // Check essential fields and fix missing data
            if (!data.title) data.title = 'Untitled Resume';
            if (!data.themeColor) data.themeColor = '#9f5bff';
            
            // Ensure personalDetails has proper structure
            if (!data.personalDetails || typeof data.personalDetails !== 'object') {
                console.warn("Invalid or missing personalDetails - creating default");
                data.personalDetails = {};
            }
            
            // Make sure all personalDetails fields exist
            const personalDetailsFields = [
                'firstName', 'lastName', 'jobTitle', 'address', 
                'phone', 'email', 'linkedin', 'portfolio'
            ];
            
            personalDetailsFields.forEach(field => {
                if (data.personalDetails[field] === undefined) {
                    data.personalDetails[field] = '';
                }
            });
            
            console.log("Processed personalDetails:", data.personalDetails);
            
            // Ensure experience is properly formatted as array
            if (!data.experience || !Array.isArray(data.experience)) {
                console.warn("Invalid experience format - resetting to empty array");
                data.experience = [];
            }
            
            // Ensure education is properly formatted as array
            if (!data.education || !Array.isArray(data.education)) {
                console.warn("Invalid education format - resetting to empty array");
                data.education = [];
            }
            
            // Ensure skills is properly formatted as array
            if (!data.skills || !Array.isArray(data.skills)) {
                console.warn("Invalid skills format - resetting to empty array");
                data.skills = [];
            }
            
            console.log("Final processed resume data:", JSON.stringify(data, null, 2));
            
            // Update context directly instead of local state
            // setResumeInfo(data);
        } catch (error) {
            console.error('Error fetching resume:', error);
            toast.error('Failed to load resume');
        } finally {
            setLoading(false);
        }
    };

    const HandleDownload = async () => {
        try {
            toast.info('Preparing your resume for download...');
            
            // Access resumeInfo from context
            // const { resumeInfo } = useContext(ResumeInfoContext);
            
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

    // Create a deep copy of resumeInfo to prevent reference issues
    // const safeResumeInfo = resumeInfo ? JSON.parse(JSON.stringify(resumeInfo)) : null;
    
    // console.log("ViewResume rendering with processed data:", safeResumeInfo);
    
    // if (!safeResumeInfo) {
    //     return (
    //         <div className="flex flex-col items-center justify-center min-h-screen">
    //             <Header />
    //             <div className="text-center p-10 border rounded-lg mt-10">
    //                 <h2 className="text-xl font-bold mb-2">Resume Not Found</h2>
    //                 <p>We couldn't find the resume data. Please go back and check your resume.</p>
    //                 <Button onClick={() => window.history.back()} className="mt-4">
    //                     Go Back
    //                 </Button>
    //             </div>
    //         </div>
    //     );
    // }
    
    return (
        <ResumeInfoProvider>
            <div id="no-print">
                <Header />
                <div className='my-10 mx-10 md:mx-20 lg:mx-36'>
                    <h2 className='text-center text-2xl font-medium'>
                        Congrats! Your Ultimate AI generates Resume is ready!</h2>
                    <p className='text-center text-gray-400'>Now you are ready to download your resume and you can share unique 
                        resume url with your friends and family</p>
                    <div className='flex justify-center gap-4 my-10'>
                        <Button onClick={HandleDownload} className="flex items-center gap-2">
                            <Download className="w-4 h-4" /> Download
                        </Button>
                        <RWebShare
                            data={{
                                text: "Hello Everyone, This is my resume please open url to see it",
                                url: `${import.meta.env.VITE_BASE_URL || window.location.origin}/my-resume/${resumeId}/view`,
                                title: `${resumeInfo?.personalDetails?.firstName || ''} ${resumeInfo?.personalDetails?.lastName || ''} resume`,
                            }}
                            onClick={() => toast.success('Resume shared successfully!')}
                        >
                            <Button className="flex items-center gap-2">
                                <Share className="w-4 h-4" /> Share
                            </Button>
                        </RWebShare>
                    </div>
                </div>
            </div>
            {/* This section will show in both view and print mode */}
            <div className="mx-auto max-w-4xl mb-12" id="preview-container">
                <div ref={resumeRef} className="print-section" id="print-area">
                    <div id="resume-data-debug" style={{ display: 'none' }}>
                        {JSON.stringify(resumeInfo)}
                    </div>
                    <ResumePreview />
                </div>
            </div>
        </ResumeInfoProvider>
    )
}

export default ViewResume