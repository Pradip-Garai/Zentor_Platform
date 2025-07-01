"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { collection, setDoc, doc } from "firebase/firestore";
import { resourcesDb } from "@/lib/firebase";
import AdminProtectedRoute from "@/components/admin-protected-route";

const CLOUDINARY_UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "pradip_garai";
const CLOUDINARY_CLOUD_NAME = "dnppjlmjl"; // Hardcode for now since it's public anyway
const CLOUDINARY_API = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`;

const initialState = {
  companyId: "",
  name: "",
  logo: null,
  about: {
    origin: "",
    services: "",
    locations: "",
    jobRoles: "",
    techStack: "",
    workCulture: "",
  },
  rounds: "",
  syllabus: "",
  cutoff: "",
  questions: "",
  portal: "",
};

function AddCompanyPage() {
  const [form, setForm] = useState(initialState);
  const [logoPreview, setLogoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "logo") {
      setForm((prev) => ({ ...prev, logo: files[0] }));
      setLogoPreview(URL.createObjectURL(files[0]));
    } else if (name.startsWith("about.")) {
      const key = name.split(".")[1];
      setForm((prev) => ({ ...prev, about: { ...prev.about, [key]: value } }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    let logoUrl = "";

    try {
      // 1. Upload logo to Cloudinary if file is selected
      if (form.logo && typeof form.logo !== "string") {
        console.log("Uploading to Cloudinary...");
        const data = new FormData();
        data.append("file", form.logo);
        data.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

        try {
          const res = await fetch(CLOUDINARY_API, {
            method: "POST",
            body: data,
          });

          const responseText = await res.text();
          let result;

          try {
            result = JSON.parse(responseText);
            console.log("Cloudinary response:", result);
          } catch (jsonErr) {
            console.error("Failed to parse Cloudinary response:", responseText);
            throw new Error(`Invalid Cloudinary response: ${responseText}`);
          }

          if (!result.secure_url) {
            throw new Error(
              result.error?.message || "No secure_url in response"
            );
          }

          logoUrl = result.secure_url;
          console.log("Upload successful:", logoUrl);
        } catch (uploadErr) {
          console.error("Upload failed:", uploadErr);
          throw new Error(`Logo upload failed: ${uploadErr.message}`);
        }
      } else {
        logoUrl = typeof form.logo === "string" ? form.logo : "";
      }

      // 2. Prepare data for Firestore
      const companyData = {
        cid: form.companyId,
        name: form.name,
        logo: logoUrl || "", // Ensure it's never undefined
        sections: {
          about: {
            title: "ABOUT COMPANY",
            content: {
              origin: form.about.origin,
              services: form.about.services,
              locations: form.about.locations,
              jobRoles: form.about.jobRoles.split(",").map((s) => s.trim()),
              techStack: form.about.techStack.split(",").map((s) => s.trim()),
              workCulture: form.about.workCulture
                .split(",")
                .map((s) => s.trim()),
            },
          },
          rounds: {
            title: "ROUNDS",
            content: form.rounds.split("\n").map((s) => s.trim()),
          },
          syllabus: {
            title: "SYLLABUS",
            content: form.syllabus.split("\n").map((s) => s.trim()),
          },
          cutoff: {
            title: "CUT OFF",
            content: form.cutoff.split("\n").map((s) => s.trim()),
          },
          questions: {
            title: "PREVIOUS YEARS QUESTION",
            content: form.questions.split("\n").map((s) => s.trim()),
          },
          portal: {
            title: "CAREER PORTAL",
            link: form.portal,
          },
        },
      };

      await setDoc(
        doc(collection(resourcesDb, "Companies"), form.companyId),
        companyData
      );

      setSuccess("✅ Company added successfully!");
      setForm(initialState);
      setLogoPreview(null);
    } catch (err) {
      console.error("Upload/Save Error:", err);
      setError("❌ Failed to add company: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center py-10 mt-15">
      <h1 className="text-3xl font-bold mb-8">Add Company</h1>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-zinc-900 p-8 rounded-lg shadow-lg space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="companyId">Company Id</Label>
            <Input
              id="companyId"
              name="companyId"
              value={form.companyId}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Company Name</Label>
            <Input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="logo">Company Logo</Label>
            <Input
              id="logo"
              type="file"
              name="logo"
              accept="image/*"
              onChange={handleChange}
            />
            {logoPreview && (
              <img
                src={logoPreview}
                alt="Logo Preview"
                className="mt-2 h-16 rounded-md"
              />
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="portal">Career Portal Link</Label>
            <Input
              id="portal"
              name="portal"
              value={form.portal}
              onChange={handleChange}
            />
          </div>
        </div>

        {[
          "origin",
          "services",
          "locations",
          "jobRoles",
          "techStack",
          "workCulture",
        ].map((field) => (
          <div key={field} className="space-y-2">
            <Label htmlFor={`about.${field}`} className="capitalize">
              About ({field})
            </Label>
            <Input
              id={`about.${field}`}
              name={`about.${field}`}
              value={form.about[field]}
              onChange={handleChange}
            />
          </div>
        ))}

        {[
          { name: "rounds", label: "Company Rounds" },
          { name: "syllabus", label: "Company Syllabus" },
          { name: "cutoff", label: "Company Cut Off" },
          { name: "questions", label: "Previous Year Questions" },
        ].map((item) => (
          <div key={item.name} className="space-y-2">
            <Label htmlFor={item.name}>{item.label} (one per line)</Label>
            <Textarea
              id={item.name}
              name={item.name}
              value={form[item.name]}
              onChange={handleChange}
              rows={3}
            />
          </div>
        ))}

        {error && <div className="text-red-500">{error}</div>}
        {success && <div className="text-green-500">{success}</div>}

        <Button
          type="submit"
          disabled={loading}
          className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
        >
          {loading ? "Adding..." : "Add Company"}
        </Button>
      </form>
    </div>
  );
}

const ProtectedAddCompanyPage = () => {
  return (
    <AdminProtectedRoute>
      <AddCompanyPage />
    </AdminProtectedRoute>
  );
};

export default ProtectedAddCompanyPage;
