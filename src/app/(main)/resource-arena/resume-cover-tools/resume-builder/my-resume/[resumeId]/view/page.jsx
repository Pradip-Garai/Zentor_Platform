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
      GetResumeInfo();
    }
  }, [resumeId]);

  const GetResumeInfo = async () => {
    try {
      setLoading(true);
      const resp = await GlobalApi.GetResumeById(resumeId);
      const data = JSON.parse(JSON.stringify(resp.data));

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

  // Fix for unsupported color functions like oklch() and lch()
  const removeUnsupportedColors = (element) => {
    const allElements = element.querySelectorAll("*");

    allElements.forEach((el) => {
      const style = getComputedStyle(el);
      const props = ['backgroundColor', 'color', 'borderColor', 'fill', 'stroke'];

      props.forEach((prop) => {
        const val = style[prop];
        if (val?.includes("oklch") || val?.includes("lch")) {
          el.style[prop] = (prop === 'color' || prop === 'stroke' || prop === 'fill')
            ? '#000000'
            : '#ffffff';
        }
      });
    });
  };

  const HandleDownload = async () => {
    try {
      toast.info('Generating PDF...');

      if (!resumeRef.current) {
        toast.error('Resume preview not available.');
        return;
      }
      
      const resumeElement = resumeRef.current;

      resumeElement.classList.add('force-pdf-colors');
      removeUnsupportedColors(resumeElement);

      await new Promise(res => requestAnimationFrame(res));
      await new Promise(res => setTimeout(res, 100));

      const canvas = await html2canvas(resumeElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height],
      });

      pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);

      const firstName = resumeInfo?.personalDetails?.firstName || 'Resume';
      const lastName = resumeInfo?.personalDetails?.lastName || '';
      const filename = `${firstName}_${lastName}_Resume.pdf`.replace(/\s+/g, '_');

      pdf.save(filename);
      toast.success('Resume downloaded as PDF!');
    } catch (error) {
      console.error('PDF download error:', error);
      toast.error('Failed to generate PDF!');
    } finally {
      resumeRef.current?.classList.remove('force-pdf-colors');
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
        <div className='mb-6 mt-19 mx-10 md:mx-20 lg:mx-36'>
          <h2 className='text-center text-2xl font-medium'>
            🎉 Congrats! Your AI-generated resume is ready!
          </h2>
          <p className='text-center text-gray-400'>
            You can download it and share your unique resume URL with others.
          </p>
          <div className='flex justify-center gap-4 my-10'>
            <Button onClick={HandleDownload} className="flex items-center gap-2">
              <Download className="w-4 h-4" /> Download as PDF
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl mb-12 pt-16" id="preview-container">
        <div
          ref={resumeRef}
          className="print-section"
          id="print-area"
          style={{
            width: '794px',
            minHeight: '1123px',
            height: 'auto',
            overflow: 'visible',
            background: '#fff',
            padding: '40px',
            fontSize: '13px',
          }}
        >
          <ResumePreview key={JSON.stringify(resumeInfo?.personalDetails)} />
        </div>
      </div>
    </>
  );
}

export default ViewResume;
