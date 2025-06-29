import { Button } from "@/components/ui/button";
import { ResumeInfoContext } from "@/context/ResumeInfoContext";
import { Trash2, Calendar } from "lucide-react";
import React, { useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import "./date-input.css";

function Certifications({ enabledNext }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const [certificationsList, setCertificationsList] = useState([
    {
      name: "",
      issuer: "",
      date: "",
      url: "",
    },
  ]);

  useEffect(() => {
    // Load certifications from context
    if (resumeInfo?.certifications?.length > 0) {
      setCertificationsList(resumeInfo.certifications);
    }

    // If we have valid certifications in resumeInfo, enable Next button
    const hasValidCerts = resumeInfo?.certifications?.some(
      (cert) => cert.name && cert.issuer
    );

    if (hasValidCerts) {
      enabledNext(true);
    }

    // Log the current state for debugging
    console.log("Current resumeInfo:", resumeInfo);
    console.log("Current certificationsList:", certificationsList);
  }, [resumeInfo?.certifications]);

  const onSave = () => {
    // Enhanced validation - requires at least name and issuer
    const validCertifications = certificationsList.filter(
      (item) => item.name.trim() !== "" && item.issuer.trim() !== ""
    );

    if (validCertifications.length === 0) {
      if (
        certificationsList.some(
          (cert) => cert.name.trim() !== "" || cert.issuer.trim() !== ""
        )
      ) {
        // User started entering data but it's incomplete
        toast.warning(
          "Please provide both Certification Name and Issuer for each entry"
        );
        return;
      } else {
        // User didn't enter any data
        toast.warning(
          "Add at least one certification or continue to the next section"
        );
        enabledNext(true); // Allow skipping this section
        return;
      }
    }

    // Format dates if needed
    const formattedCertifications = validCertifications.map((cert) => ({
      ...cert,
      // Clean up the data to ensure consistent formatting
      name: cert.name.trim(),
      issuer: cert.issuer.trim(),
      date: cert.date.trim(),
      url: cert.url.trim(),
    }));

    // Create new resumeInfo object with updated certifications
    const updatedResumeInfo = {
      ...resumeInfo,
      certifications: formattedCertifications,
    };

    // Update context with new data
    setResumeInfo(updatedResumeInfo);

    // Log the saved data
    console.log("Saving certifications:", formattedCertifications);
    console.log("Updated resumeInfo:", updatedResumeInfo);

    toast.success("Certifications saved successfully!");
    enabledNext(true);
  };

  const onChangeCertification = (e, index, field) => {
    const { value } = e.target;
    const newList = [...certificationsList];

    if (field === "date") {
      // Format date from yyyy-mm-dd to dd-mm-yyyy
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        const formattedDate = date.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });
        newList[index][field] = formattedDate;
      } else {
        newList[index][field] = value;
      }
    } else {
      newList[index][field] = value;
    }

    setCertificationsList(newList);

    // Check if we have at least one valid certification with name and issuer
    const hasValidCertification = newList.some(
      (cert) => cert.name.trim() !== "" && cert.issuer.trim() !== ""
    );

    // Only enable Next if we have valid data
    enabledNext(hasValidCertification);
  };

  const addCertification = () => {
    // Check if last entry has at least some data to prevent empty entries
    const lastEntry = certificationsList[certificationsList.length - 1];
    const isLastEntryEmpty =
      !lastEntry.name && !lastEntry.issuer && !lastEntry.date && !lastEntry.url;

    if (isLastEntryEmpty) {
      toast.info("Please fill in the current certification entry first");
      return;
    }

    setCertificationsList([
      ...certificationsList,
      {
        name: "",
        issuer: "",
        date: "",
        url: "",
      },
    ]);

    // Only disable next if we don't have any complete certifications
    const hasCompleteEntry = certificationsList.some(
      (cert) => cert.name.trim() !== "" && cert.issuer.trim() !== ""
    );

    enabledNext(!hasCompleteEntry);

    // Scroll to the new certification entry
    setTimeout(() => {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth",
      });
    }, 100);
  };

  const deleteCertification = (index) => {
    let newList;

    if (certificationsList.length === 1) {
      // If it's the only certification, reset it to empty
      newList = [
        {
          name: "",
          issuer: "",
          date: "",
          url: "",
        },
      ];
    } else {
      // Remove the certification at the specified index
      newList = [...certificationsList];
      newList.splice(index, 1);
    }

    setCertificationsList(newList);

    // Check if any remaining certifications are valid
    const hasValidCertification = newList.some(
      (cert) => cert.name.trim() !== "" && cert.issuer.trim() !== ""
    );

    // Update Next button state based on valid certifications
    enabledNext(hasValidCertification);

    toast.success("Certification removed");
  };

  return (
    <div className="p-5 mt-5 bg-slate-50/10 backdrop-blur-sm rounded-md">
      <h2 className="text-xl font-bold">Certifications</h2>
      <p className="text-sm text-slate-200 mb-4">
        Add your professional certifications and credentials
      </p>

      {certificationsList.map((item, index) => (
        <div key={index} className="p-5 mb-5 bg-black/40 rounded-lg">
          <div className="flex justify-end">
            <Button
              variant="default"
              size="icon"
              onClick={() => deleteCertification(index)}
            >
              <Trash2 />
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="mb-4">
              <label className="block text-sm mb-2">
                Certification Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className="w-full p-2 rounded bg-black/40 text-white border border-gray-600 focus:border-white focus:outline-none"
                placeholder="e.g., AWS Certified Solutions Architect"
                value={item.name}
                onChange={(e) => onChangeCertification(e, index, "name")}
                required
              />
              {item.name.trim() === "" && (
                <p className="text-xs text-amber-400 mt-1">Required field</p>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm mb-2">
                Issuer <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className="w-full p-2 rounded bg-black/40 text-white border border-gray-600 focus:border-white focus:outline-none"
                placeholder="e.g., Amazon Web Services"
                value={item.issuer}
                onChange={(e) => onChangeCertification(e, index, "issuer")}
                required
              />
              {item.issuer.trim() === "" && (
                <p className="text-xs text-amber-400 mt-1">Required field</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="mb-4">
              <label className="block text-sm mb-2">Start Date</label>
              <div className="relative">
                <input
                  type="date"
                  className="w-full p-2 rounded bg-black/40 text-white border border-gray-600 focus:border-white focus:outline-none"
                  value={item.date}
                  onChange={(e) => onChangeCertification(e, index, "date")}
                  style={{
                    colorScheme: "dark",
                  }}
                />
                <Calendar
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
                  size={20}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm mb-2">
                URL/Credential ID (Optional)
              </label>
              <input
                type="text"
                className="w-full p-2 rounded bg-black/40 text-white border border-gray-600 focus:border-white focus:outline-none"
                placeholder="e.g., https://credential.net/abc123"
                value={item.url}
                onChange={(e) => onChangeCertification(e, index, "url")}
              />
              <p className="text-xs text-gray-400 mt-1">
                Link to your credential verification
              </p>
            </div>
          </div>
        </div>
      ))}

      <div className="flex gap-3 justify-between">
        <Button
          onClick={addCertification}
          variant="outline"
          className="bg-black/40 text-white border-white hover:bg-black/60"
        >
          Add Certification
        </Button>
        <Button
          onClick={onSave}
          className="bg-white text-black hover:bg-gray-200"
        >
          Save
        </Button>
      </div>
    </div>
  );
}

export default Certifications;
