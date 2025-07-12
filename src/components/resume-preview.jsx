"use client";

import { useState, useRef } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

/**
 * @typedef {Object} WorkExperience
 * @property {string} id
 * @property {string} company
 * @property {string} position
 * @property {string} startDate
 * @property {string} endDate
 * @property {string} description
 * @property {string} achievements
 */

/**
 * @typedef {Object} Education
 * @property {string} id
 * @property {string} institution
 * @property {string} degree
 * @property {string} field
 * @property {string} graduationDate
 * @property {string} description
 */

/**
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {string} technologies
 * @property {string} link
 * @property {string} startDate
 * @property {string} endDate
 */

/**
 * @typedef {Object} Achievement
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string} date
 */

/**
 * @typedef {Object} FormData
 * @property {Object} personalInfo
 * @property {string} personalInfo.name
 * @property {string} personalInfo.email
 * @property {string} personalInfo.phone
 * @property {string} personalInfo.location
 * @property {string} personalInfo.linkedin
 * @property {string} summary
 * @property {WorkExperience[]} workExperience
 * @property {Education[]} education
 * @property {Project[]} projects
 * @property {Achievement[]} achievements
 * @property {string} skills
 */

/**
 * @param {Object} props
 * @param {FormData} props.formData
 */
export function ResumePreview({ formData }) {
  const [activeView, setActiveView] = useState("preview");
  const resumeRef = useRef(null);

  const formatAchievements = (achievements) => {
    if (!achievements) return [];

    // Split by new line or bullet points
    return achievements
      .split(/\n|•/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .map((item) => (item.startsWith("•") ? item : `• ${item}`));
  };

  const formatSkills = (skills) => {
    if (!skills) return [];

    // Split by commas, new lines, bullet points, or vertical bars
    return skills
      .split(/,|\n|•|\|/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  };

  const printResume = () => {
    const printWindow = window.open("", "_blank");
    if (printWindow && resumeRef.current) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${formData.personalInfo.name || "My"} - Resume</title>
            <style>
              @page {
                size: A4;
                margin: 0;
              }
              html, body {
                width: 210mm;
                height: 297mm;
                margin: 0;
                padding: 0;
                background-color: #ffffff;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.3;
                color: #000000;
              }
              .a4-container {
                width: 210mm;
                height: 297mm;
                padding: 15mm;
                margin: 0;
                background-color: #ffffff;
                box-sizing: border-box;
                position: relative;
              }
              h1 {
                font-size: 22px;
                font-weight: bold;
                text-align: center;
                margin-bottom: 6px;
                color: #000000;
              }
              h2 {
                font-size: 16px;
                font-weight: 600;
                border-bottom: 1px solid #000000;
                padding-bottom: 3px;
                margin-bottom: 8px;
                color: #000000;
              }
              .contact-info {
                text-align: center;
                margin-bottom: 12px;
                font-size: 13px;
              }
              .section {
                margin-bottom: 12px;
              }
              .font-bold, strong {
                font-weight: bold;
              }
              .font-medium {
                font-weight: 500;
              }
              ul {
                margin-top: 4px;
                padding-left: 16px;
                margin-bottom: 4px;
                list-style-type: disc;
              }
              li {
                margin-bottom: 2px;
                color: #000000;
              }
              p {
                margin-bottom: 4px;
                color: #000000;
              }
              .skill-tag,
              span[class*="bg-card"] {
                display: inline;
                background-color: transparent;
                color: #000000;
                border: none;
                padding: 0;
                margin: 0;
                font-size: 14px;
                font-weight: normal;
                line-height: 1.5;
              }
              }
              .flex {
                display: flex;
              }
              .flex-wrap {
                flex-wrap: wrap;
              }
              .justify-between {
                justify-content: space-between;
              }
              .justify-center {
                justify-content: center;
              }
              .gap-2 {
                gap: 8px;
              }
              .gap-4 {
                gap: 16px;
              }
              .mb-2 {
                margin-bottom: 4px;
              }
              .mb-3 {
                margin-bottom: 6px;
              }
              .mb-5 {
                margin-bottom: 10px;
              }
              .mb-6 {
                margin-bottom: 12px;
              }
              .text-sm {
                font-size: 13px;
              }
              .text-xs {
                font-size: 11px;
              }
              .italic {
                font-style: italic;
              }
              .text-center {
                text-align: center;
              }
              .pb-3 {
                padding-bottom: 6px;
              }
              .border-b, .border-b-2 {
                border-bottom: 1px solid #000000;
              }
              .text-gray-500 {
                color: #6b7280;
              }
              @media print {
                body {
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                }
                * {
                  color: #000000 !important;
                }
              }
            </style>
          </head>
          <body>
            <div class="a4-container">
              ${resumeRef.current.innerHTML}
            </div>
            <script>
              // Convert any problematic elements before printing
              document.querySelectorAll('.bg-card, [class*="text-"]').forEach(el => {
                if (el.classList.contains('bg-card')) {
                  el.classList.remove('bg-card');
                  el.classList.add('skill-tag');
                }
                
                // Remove any text-white or similar classes that might cause color issues
                if (el.classList.contains('text-white')) {
                  el.style.color = '#000000';
                  el.classList.remove('text-white');
                }
              });
              
              // Auto-print once fully loaded to ensure proper rendering
              window.onload = function() {
                setTimeout(function() {
                  window.print();
                }, 500);
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();

      // Give the browser a moment to properly load the content before printing
      setTimeout(() => {
        printWindow.print();
        // Close the window after printing (optional, comment out if you don't want this behavior)
        // printWindow.close()
      }, 500);
    }
  };

  const downloadAsPDF = async () => {
    if (!resumeRef.current) return;

    try {
      // Show loading indication
      const loadingMessage = document.createElement("div");
      loadingMessage.style.position = "fixed";
      loadingMessage.style.top = "50%";
      loadingMessage.style.left = "50%";
      loadingMessage.style.transform = "translate(-50%, -50%)";
      loadingMessage.style.padding = "20px";
      loadingMessage.style.background = "rgba(0,0,0,0.8)";
      loadingMessage.style.color = "white";
      loadingMessage.style.borderRadius = "8px";
      loadingMessage.style.zIndex = "9999";
      loadingMessage.innerHTML = "Generating PDF...";
      document.body.appendChild(loadingMessage);

      // Get the name for the file
      const name = formData.personalInfo.name || "My Resume";

      // Create a clean printable version that won't use any CSS variables
      const printWindow = window.open("", "_blank");

      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>${name} - Resume</title>
              <style>
                @page {
                  size: A4;
                  margin: 0;
                }
                html, body {
                  width: 210mm;
                  height: 297mm;
                  margin: 0;
                  padding: 0;
                  background-color: #ffffff;
                  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                  line-height: 1.3;
                  color: #000000;
                }
                .a4-container {
                  width: 210mm;
                  height: 297mm;
                  padding: 15mm;
                  margin: 0;
                  background-color: #ffffff;
                  box-sizing: border-box;
                  position: relative;
                }
                h1 {
                  font-size: 22px;
                  font-weight: bold;
                  text-align: center;
                  margin-bottom: 6px;
                  color: #000000;
                }
                h2 {
                  font-size: 16px;
                  font-weight: 600;
                  border-bottom: 1px solid #000000;
                  padding-bottom: 3px;
                  margin-bottom: 8px;
                  color: #000000;
                }
                .contact-info {
                  text-align: center;
                  margin-bottom: 12px;
                  font-size: 13px;
                }
                .section {
                  margin-bottom: 12px;
                }
                .font-bold, strong {
                  font-weight: bold;
                }
                .font-medium {
                  font-weight: 500;
                }
                ul {
                  margin-top: 4px;
                  padding-left: 16px;
                  margin-bottom: 4px;
                  list-style-type: disc;
                }
                li {
                  margin-bottom: 2px;
                  color: #000000;
                }
                p {
                  margin-bottom: 4px;
                  color: #000000;
                }
                .skill-tag {
                  display: inline;
                  background-color: transparent;
                  border: none;
                  padding: 0;
                  margin: 0;
                  font-size: 14px;
                  color: #000000;
                  font-weight: normal;
                }
                }
                .flex {
                  display: flex;
                }
                .flex-wrap {
                  flex-wrap: wrap;
                }
                .justify-between {
                  justify-content: space-between;
                }
                .justify-center {
                  justify-content: center;
                }
                .gap-2 {
                  gap: 8px;
                }
                .gap-4 {
                  gap: 16px;
                }
                .mb-2 {
                  margin-bottom: 4px;
                }
                .mb-3 {
                  margin-bottom: 6px;
                }
                .mb-5 {
                  margin-bottom: 10px;
                }
                .mb-6 {
                  margin-bottom: 12px;
                }
                .mt-2 {
                  margin-top: 4px;
                }
                .mt-3 {
                  margin-top: 6px;
                }
                .text-sm {
                  font-size: 13px;
                }
                .text-xs {
                  font-size: 11px;
                }
                .italic {
                  font-style: italic;
                }
                .text-center {
                  text-align: center;
                }
                .pb-3 {
                  padding-bottom: 6px;
                }
                .border-b-2 {
                  border-bottom: 2px solid #000000;
                }
                .pb-1 {
                  padding-bottom: 4px;
                }
                .text-lg {
                  font-size: 16px;
                }
                .last\\:border-b-0:last-child {
                  border-bottom: none;
                }
                .last\\:pb-0:last-child {
                  padding-bottom: 0;
                }
                .text-gray-500 {
                  color: #6b7280;
                }
                .leading-relaxed {
                  line-height: 1.5;
                }
                .space-y-1 > * + * {
                  margin-top: 4px;
                }
                .space-y-2 > * + * {
                  margin-top: 8px;
                }
                .pl-5 {
                  padding-left: 20px;
                }
              </style>
            </head>
            <body>
              <div class="a4-container">
                ${resumeRef.current.innerHTML}
              </div>
              <script>
                // Convert any dynamic classes to static ones
                document.querySelectorAll('.bg-card, [class*="text-"]').forEach(el => {
                  if (el.classList.contains('bg-card')) {
                    el.classList.remove('bg-card');
                    el.classList.add('skill-tag');
                  }
                  
                  // Remove any text-white or similar classes that might cause color issues
                  if (el.classList.contains('text-white')) {
                    el.classList.remove('text-white');
                  }
                });
                
                // Clean up any other problematic styles
                document.querySelectorAll('*').forEach(el => {
                  if (getComputedStyle(el).color === 'transparent') {
                    el.style.color = '#000000';
                  }
                });
                
                // Wait for resources to load
                window.onload = function() {
                  // Function to convert the document to PDF
                  const convertToPdf = async () => {
                    try {
                      // Get HTML content
                      const html = document.documentElement.outerHTML;
                      
                      // Import and use jsPDF directly
                      const pdf = new window.parent.jsPDF({
                        orientation: 'portrait',
                        unit: 'mm',
                        format: 'a4'
                      });
                      
                      // Capture the content
                      const canvas = await html2canvas(document.body.firstChild, {
                        scale: 2,
                        useCORS: true,
                        logging: false,
                        backgroundColor: '#ffffff'
                      });
                      
                      // Calculate dimensions
                      const imgData = canvas.toDataURL('image/png');
                      const pdfWidth = pdf.internal.pageSize.getWidth();
                      const pdfHeight = pdf.internal.pageSize.getHeight();
                      const ratio = canvas.width / canvas.height;
                      const imgWidth = pdfWidth;
                      const imgHeight = pdfWidth / ratio;
                      
                      // Add image to PDF with appropriate scaling
                      if (imgHeight <= pdfHeight) {
                        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
                      } else {
                        const scale = pdfHeight / imgHeight;
                        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth * scale, pdfHeight);
                      }
                      
                      // Save the PDF
                      pdf.save("${name.replace(/\s+/g, "_")}_ATS_Resume.pdf");
                      window.close();
                    } catch (error) {
                      console.error("PDF conversion error:", error);
                      alert("Could not generate PDF: " + error.message);
                      window.close();
                    }
                  };                      // Execute the PDF conversion directly
                      convertToPdf();
                };
              </script>
            </body>
          </html>
        `);
        printWindow.document.close();

        // Set up a listener to know when the window is done processing
        const checkWindowClosed = setInterval(() => {
          if (printWindow.closed) {
            clearInterval(checkWindowClosed);
            document.body.removeChild(loadingMessage);
          }
        }, 1000);

        // Fallback cleanup after 15 seconds
        setTimeout(() => {
          clearInterval(checkWindowClosed);
          if (document.body.contains(loadingMessage)) {
            document.body.removeChild(loadingMessage);
          }
        }, 15000);
      } else {
        document.body.removeChild(loadingMessage);
        alert(
          "Could not open a new window for PDF generation. Please check your popup blocker settings."
        );
      }
    } catch (error) {
      console.error("Error generating PDF:", error);
      const loadingMessage = document.querySelector(
        'div[style*="z-index: 9999"]'
      );
      if (loadingMessage) document.body.removeChild(loadingMessage);
      alert(
        "There was an issue creating your PDF. Please try again: " +
          error.message
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70 relative group">
          Your ATS-Friendly Resume
          <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-primary to-primary/50 group-hover:w-full transition-all duration-300"></span>
        </h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={printResume}
            className="flex items-center gap-2 hover:bg-primary/10 transition-all"
          >
            <Download className="h-4 w-4" />
            Download Resume
          </Button>
        </div>
      </div>

      <div className="bg-primary/5 border border-primary/10 rounded-lg p-3 mb-6 text-sm text-muted-foreground hover:bg-primary/10 hover:border-primary/20 transition-colors">
        <p className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 text-primary animate-pulse"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          This resume follows ATS best practices and has been optimized for easy
          parsing by Applicant Tracking Systems.
        </p>
      </div>

      <Tabs value={activeView} onValueChange={setActiveView} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="preview" className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Resume Preview
          </TabsTrigger>
          <TabsTrigger value="ats-tips" className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            ATS Optimization Tips
          </TabsTrigger>
        </TabsList>

        <TabsContent value="preview">
          <div className="flex justify-center print-container">
            <div className="a4-page shadow-lg border border-gray-200 bg-white">
              <div ref={resumeRef} className="resume-content">
                {/* Header */}
                <div className="text-center -mt-9">
                  <h1>{formData.personalInfo.name || "Full Name"}</h1>
                  <div className="text-sm">
                    <div>
                      {formData.personalInfo.email || "email@example.com"}
                    </div>
                    <div className="flex flex-wrap justify-center gap-2">
                      <span>
                        {formData.personalInfo.phone || "Phone Number"}
                      </span>
                      <span>
                        {formData.personalInfo.location || "City, State"}
                      </span>
                      <span>
                        {formData.personalInfo.linkedin || "LinkedIn URL"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div className="mb-5">
                  <h2 className="text-lg font-semibold border-b-2 border-black pb-1 mb-3">
                    Professional Summary
                  </h2>
                  <p className="leading-relaxed text-sm">
                    {formData.summary ||
                      "Your professional summary will appear here. Add a brief overview of your skills, experience, and career objectives."}
                  </p>
                </div>

                {/* Work Experience */}
                <div className="mb-5">
                  <h2 className="text-lg font-semibold border-b-2 border-black pb-1 mb-3">
                    Work Experience
                  </h2>
                  {formData.workExperience.length > 0 ? (
                    formData.workExperience.map((exp) => (
                      <div key={exp.id} className="mb-3 pb-2 last:pb-0">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                          <div>
                            <div className="font-bold text-sm">
                              {exp.position || "Position Title"}
                            </div>
                            <div className="font-medium text-sm">
                              {exp.company || "Company Name"}
                            </div>
                          </div>
                          <div className="text-sm italic">
                            {exp.startDate || "Start Date"} {" – "}{" "}
                            {exp.endDate || "End Date"}
                          </div>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed">
                          {exp.description ||
                            "Brief description of your role and responsibilities"}
                        </p>
                        <ul className="mt-3 text-sm list-disc pl-5 space-y-2">
                          {exp.achievements ? (
                            formatAchievements(exp.achievements).map(
                              (achievement, i) => (
                                <li key={i} className="leading-relaxed">
                                  {achievement.replace(/^•\s*/, "")}
                                </li>
                              )
                            )
                          ) : (
                            <li className="leading-relaxed text-gray-500">
                              Add key achievements and results here
                            </li>
                          )}
                        </ul>
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500 italic text-sm">
                      Your work experience will appear here. Add details about
                      your previous roles.
                    </div>
                  )}
                </div>

                {/* Education */}
                <div className="mb-5">
                  <h2 className="text-lg font-semibold border-b-2 border-black pb-1 mb-3">
                    Education
                  </h2>
                  {formData.education.length > 0 ? (
                    formData.education.map((edu) => (
                      <div key={edu.id} className="mb-3 pb-2 last:pb-0">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                          <div>
                            {edu.degree && edu.field ? (
                              <div className="font-bold text-sm">
                                {edu.degree} in {edu.field}
                              </div>
                            ) : (
                              <div className="font-bold text-sm">
                                {edu.degree || "Degree"}{" "}
                                {edu.field
                                  ? `in ${edu.field}`
                                  : "(Field of Study)"}
                              </div>
                            )}
                            <div className="font-medium text-sm">
                              {edu.institution || "Institution Name"}
                            </div>
                          </div>
                          <div className="text-sm italic">
                            {edu.graduationDate || "Graduation Year"}
                          </div>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed">
                          {edu.description ||
                            "Additional details about your education, honors, relevant coursework, etc."}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500 italic text-sm">
                      Your education details will appear here. Add information
                      about your degrees and institutions.
                    </div>
                  )}
                </div>

                {/* Projects */}
                <div className="mb-5">
                  <h2 className="text-lg font-semibold border-b-2 border-black pb-1 mb-3">
                    Projects
                  </h2>
                  {formData.projects && formData.projects.length > 0 ? (
                    formData.projects.map((project) => (
                      <div key={project.id} className="mb-3 pb-2 last:pb-0">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                          <div>
                            <div className="font-bold text-sm">
                              {project.name || "Project Name"}
                              {project.link && (
                                <span className="text-xs font-normal text-blue-600 ml-2">
                                  ({project.link})
                                </span>
                              )}
                            </div>
                            {project.technologies && (
                              <div className="text-xs font-medium text-gray-700">
                                Technologies: {project.technologies}
                              </div>
                            )}
                          </div>
                          <div className="text-sm italic">
                            {project.startDate && project.endDate
                              ? `${project.startDate} - ${project.endDate}`
                              : project.startDate ||
                                project.endDate ||
                                "Project Duration"}
                          </div>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed">
                          {project.description ||
                            "Project description and key achievements will appear here."}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500 italic text-sm">
                      Your project details will appear here. Add information
                      about your key projects and contributions.
                    </div>
                  )}
                </div>

                {/* Achievements */}
                <div className="mb-5">
                  <h2 className="text-lg font-semibold border-b-2 border-black pb-1 mb-3">
                    Achievements
                  </h2>
                  {formData.achievements && formData.achievements.length > 0 ? (
                    formData.achievements.map((achievement) => (
                      <div key={achievement.id} className="mb-3 pb-2 last:pb-0">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                          <div className="font-bold text-sm">
                            {achievement.title || "Achievement Title"}
                          </div>
                          <div className="text-sm italic">
                            {achievement.date || "Date"}
                          </div>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed">
                          {achievement.description ||
                            "Achievement description and significance will appear here."}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500 italic text-sm">
                      Your achievements will appear here. Add information about
                      your key accomplishments and recognitions.
                    </div>
                  )}
                </div>

                {/* Skills */}
                <div>
                  <h2 className="text-lg font-semibold border-b-2 border-black pb-1 mb-3">
                    Skills
                  </h2>
                  <p className="mt-1 leading-relaxed text-sm">
                    {formData.skills
                      ? formatSkills(formData.skills).join(" • ")
                      : "JavaScript • React • Node.js • UI/UX Design • Agile Methodology"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="ats-tips">
          <Card className="p-6 border border-primary/10 shadow-lg hover:shadow-xl transition-all duration-300">
            <h3 className="text-xl font-semibold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">
              ATS Optimization Tips
            </h3>
            <div className="space-y-5">
              <div className="p-4 border border-muted rounded-lg bg-muted/20 hover:border-primary/20 hover:bg-primary/5 transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-primary">Keywords</h4>
                    <p className="text-muted-foreground mt-1">
                      Your resume includes keywords that match the job
                      description. ATS systems scan for these keywords to
                      determine relevance.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 border border-muted rounded-lg bg-muted/20 hover:border-primary/20 hover:bg-primary/5 transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 6h16M4 12h16m-7 6h7"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-primary">Formatting</h4>
                    <p className="text-muted-foreground mt-1">
                      This resume uses a clean, simple format that ATS systems
                      can easily parse. Avoid tables, headers/footers, and
                      complex formatting that might confuse ATS.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 border border-muted rounded-lg bg-muted/20 hover:border-primary/20 hover:bg-primary/5 transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-primary">File Format</h4>
                    <p className="text-muted-foreground mt-1">
                      When downloading, save as a PDF or .docx file as these are
                      most compatible with ATS systems.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 border border-muted rounded-lg bg-muted/20 hover:border-primary/20 hover:bg-primary/5 transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-primary">
                      Quantifiable Achievements
                    </h4>
                    <p className="text-muted-foreground mt-1">
                      Including metrics and numbers in your achievements helps
                      both ATS and human reviewers understand your impact.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 border border-muted rounded-lg bg-muted/20 hover:border-primary/20 hover:bg-primary/5 transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-primary">
                      Job Title Alignment
                    </h4>
                    <p className="text-muted-foreground mt-1">
                      When possible, match your job titles to those in the job
                      description (if accurate to your experience).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-primary/10">
              <div className="flex items-center justify-center">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-medium px-4 py-2 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 animate-pulse"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                    />
                  </svg>
                  ZENTOR™ ATS OPTIMIZATION TECHNOLOGY
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
