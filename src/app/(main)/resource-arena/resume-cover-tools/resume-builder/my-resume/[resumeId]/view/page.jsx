"use client";

import Header from '@/components/header';
import { Button } from '@/components/ui/button';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import ResumePreview from '@/app/(main)/resource-arena/resume-cover-tools/resume-builder/resume/components/ResumePreview';
import React, { useEffect, useRef, useState, useContext } from 'react';
import { useParams } from 'next/navigation';
import GlobalApi from '@/service/GlobalApi';
import { toast } from 'sonner';
import { Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

function ViewResume() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { resumeId } = useParams();
  const resumeRef = useRef(null);
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);

  useEffect(() => {
    if (resumeId) {
      console.log("ViewResume component mounted with resumeId:", resumeId);
      GetResumeInfo();
    }
  }, [resumeId]);

  useEffect(() => {
    console.log("resumeInfo updated:", resumeInfo);
  }, [resumeInfo]);

  const GetResumeInfo = async () => {
    try {
      setLoading(true);
      setError(null);
      const resp = await GlobalApi.GetResumeById(resumeId);

      const data = JSON.parse(JSON.stringify(resp.data)); // Ensure a deep copy

      const normalizeAchievements = (arr) =>
        Array.isArray(arr)
          ? arr.map(item => typeof item === 'string' ? { title: item, description: '' } : item)
          : [];

      const normalizeCertifications = (arr) =>
        Array.isArray(arr)
          ? arr.map(item => ({
              name: item.name || '',
              issuer: item.issuer || '',
              date: item.date || '',
              url: item.url || ''
            }))
          : [];

      const normalizeProjects = (arr) =>
        Array.isArray(arr)
          ? arr.map(item => ({
              projectName: item.projectName || '',
              description: item.description || '',
              technologiesUsed: item.technologiesUsed || '',
              projectUrl: item.projectUrl || ''
            }))
          : [];

      const validatedData = {
        title: data.title || '',
        themeColor: data.themeColor || '#9f5bff',
        personalDetails: {
          firstName: data.personalDetails?.firstName || '',
          lastName: data.personalDetails?.lastName || '',
          jobTitle: data.personalDetails?.jobTitle || '',
          address: data.personalDetails?.address || '',
          phone: data.personalDetails?.phone || '',
          email: data.personalDetails?.email || '',
          linkedin: data.personalDetails?.linkedin || '',
          portfolio: data.personalDetails?.portfolio || '',
          github: data.personalDetails?.github || ''
        },
        summery: data.summery || '',
        experience: Array.isArray(data.experience) ? data.experience : [],
        education: Array.isArray(data.education) ? data.education : [],
        skills: Array.isArray(data.skills) ? data.skills : [],
        projects: normalizeProjects(data.projects),
        achievements: normalizeAchievements(data.achievements),
        certifications: normalizeCertifications(data.certifications)
      };

      setResumeInfo(validatedData);
    } catch (err) {
      console.error("Error fetching resume:", err);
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
  
      // Temporarily scale and style the resume to avoid full page capture
      resumeElement.style.transform = 'scale(1)';
      resumeElement.style.transformOrigin = 'top left';
      resumeElement.style.backgroundColor = '#fff';
  
      // Wait a frame for styles to apply
      await new Promise(resolve => setTimeout(resolve, 100));
  
      const canvas = await html2canvas(resumeElement, {
        scale: 2, // for high-quality
        useCORS: true,
        backgroundColor: '#ffffff',
        scrollY: -window.scrollY,
      });
  
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'pt', 'a4'); // 'pt' is points unit (1 pt = 1/72 inch)
  
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
  
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
  
      const firstName = resumeInfo?.personalDetails?.firstName || '';
      const lastName = resumeInfo?.personalDetails?.lastName || '';
      const filename = `${firstName}_${lastName}_Resume.pdf`.replace(/\s+/g, '_') || 'resume.pdf';
  
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(filename);
  
      toast.success('Resume downloaded successfully!');
    } catch (error) {
      console.error('Error during PDF generation:', error);
      toast.error('Error generating PDF. Falling back to print.');
      window.print();
    }
  };
  

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="ml-3">Loading your resume...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen text-red-500">
        Error: {error}
      </div>
    );
  }

  return (
    <>
      <div id="no-print">
        <Header />
        <div className='mb-6 mt-2 mx-10 md:mx-20 lg:mx-36'>
          <h2 className='text-center text-2xl font-medium'>
            🎉 Congrats! Your AI-generated resume is ready!
          </h2>
          <p className='text-center text-gray-400'>
            You can download it and share your unique resume URL with others.
          </p>
          <div className='flex justify-center gap-4 my-10'>
            <Button onClick={HandleDownload} className="flex items-center gap-2">
              <Download className="w-4 h-4" /> Download
            </Button>
          </div>
        </div>
      </div>

      {/* Preview container */}
      <div className="mx-auto max-w-4xl mb-12 pt-16" id="preview-container">
        <div ref={resumeRef} className="print-section" id="print-area">
          <ResumePreview key={JSON.stringify(resumeInfo?.personalDetails)} />
        </div>
      </div>
    </>
  );
}

export default ViewResume;
