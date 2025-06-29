import React from "react";

function CertificationsPreview({ certifications, themeColor }) {
  console.log(
    "CertificationsPreview - received certifications:",
    certifications
  );

  if (!certifications || certifications.length === 0) {
    return null;
  }

  // Filter out empty certifications and format them
  const validCertifications = certifications
    .filter((cert) => cert.name?.trim() && cert.issuer?.trim())
    .map((cert) => ({
      ...cert,
      name: cert.name.trim(),
      issuer: cert.issuer.trim(),
      date: cert.date ? cert.date.trim() : "",
      url: cert.url ? cert.url.trim() : "",
    }));

  return (
    <div className="my-6">
      <h2 className="text-center font-bold text-base mb-2 text-black">
        Certifications
      </h2>
      <hr className="border-black mb-4" />
      <div className="mt-3">
        {validCertifications.map((certification, index) => (
          <div key={index} className="mb-4 flex justify-between items-start">
            <div>
              <h3 className="text-sm font-semibold text-black">
                {certification.name}
              </h3>
              <p className="text-xs mt-1 text-gray-700">
                {certification.issuer}
              </p>
              {certification.url && (
                <a
                  href={certification.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-gray-600 hover:underline mt-1 block"
                >
                  {certification.url.includes("http")
                    ? "View credential"
                    : `Credential ID: ${certification.url}`}
                </a>
              )}
            </div>
            {certification.date && (
              <p className="text-xs text-gray-600 ml-4">{certification.date}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default CertificationsPreview;
