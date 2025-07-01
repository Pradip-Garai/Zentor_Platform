"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { collection, addDoc } from "firebase/firestore";
import { resourcesDb } from "@/lib/firebase";
import { toast } from "sonner";

// Assuming Cloudinary configuration is available in a constants file or similar
const CLOUDINARY_UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "pradip_garai"; // Replace with your actual preset
const CLOUDINARY_CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dnppjlmjl"; // Replace with your actual cloud name
const CLOUDINARY_API = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`;

export default function AddResourcePage() {
  const [formData, setFormData] = useState({
    id: "",
    title: "",
    duration: "",
    type: "",
    url: "",
    image: null,
    category: "", // Add Category back
    subcategory: "",
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, image: e.target.files[0] });
  };

  const handleSelectChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const uploadImageToCloudinary = async (file) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    data.append("folder", "/home/resources"); // Specify the folder

    try {
      const res = await fetch(CLOUDINARY_API, {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      if (result.secure_url) {
        return result.secure_url;
      } else {
        throw new Error(result.error?.message || "Cloudinary upload failed");
      }
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = "";
      if (formData.image) {
        imageUrl = await uploadImageToCloudinary(formData.image);
      }

      // Add resource details to Firebase
      await addDoc(collection(resourcesDb, "youtube-resources"), {
        id: formData.id,
        title: formData.title,
        duration: formData.duration,
        type: formData.type,
        url: formData.url,
        img: imageUrl,
        category: formData.category, // Save Category from select box
        subcategory: formData.subcategory, // Save Subcategory from input box
        createdAt: new Date(), // Add a timestamp
      });

      toast.success("Resource added successfully!");
      // Clear form
      setFormData({
        id: "",
        title: "",
        duration: "",
        type: "",
        url: "",
        image: null,
        category: "",
        subcategory: "",
      });
    } catch (error) {
      console.error("Error adding resource:", error);
      toast.error(`Failed to add resource: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black/80 text-gray-300 p-6 mt-16">
      <div className="max-w-2xl mx-auto bg-black/10 p-8 rounded-lg shadow-xl border border-gray-700">
        <h1 className="text-2xl font-bold mb-6 text-white">Add New Resource</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label
              htmlFor="id"
              className="block text-sm font-medium text-gray-400"
            >
              ID
            </Label>
            <Input
              type="text"
              id="id"
              name="id"
              value={formData.id}
              onChange={handleInputChange}
              required
              className="block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
            />
          </div>
          <div>
            <Label
              htmlFor="title"
              className="block text-sm font-medium text-gray-400"
            >
              Title
            </Label>
            <Input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              className=" block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
            />
          </div>
          <div>
            <Label
              htmlFor="duration"
              className="block text-sm font-medium text-gray-400"
            >
              Duration
            </Label>
            <Input
              type="text"
              id="duration"
              name="duration"
              value={formData.duration}
              onChange={handleInputChange}
              required
              className=" block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
            />
          </div>
          <div>
            <Label
              htmlFor="type"
              className="block text-sm font-medium text-gray-400"
            >
              Type
            </Label>
            <Select
              onValueChange={(value) => handleSelectChange("type", value)}
              value={formData.type}
              required
            >
              <SelectTrigger className="mt-1 block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500">
                <SelectValue placeholder="Select resource type" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 text-white border-gray-600">
                <SelectItem value="Live Session">Live Session</SelectItem>
                <SelectItem value="Tutorial">Tutorial</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label
              htmlFor="category"
              className="block text-sm font-medium text-gray-400"
            >
              Category
            </Label>
            <Select
              onValueChange={(value) => handleSelectChange("category", value)}
              value={formData.category}
              required
            >
              <SelectTrigger className="mt-1 block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 text-white border-gray-600">
                <SelectItem value="Aptitude">Aptitude</SelectItem>
                <SelectItem value="Coding">Coding</SelectItem>
                <SelectItem value="Technical">Technical</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label
              htmlFor="subcategory"
              className="block text-sm font-medium text-gray-400"
            >
              Subcategory
            </Label>
            <Input
              type="text"
              id="subcategory"
              name="subcategory"
              value={formData.subcategory}
              onChange={handleInputChange}
              required
              className="block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
            />
          </div>
          <div>
            <Label
              htmlFor="url"
              className="block text-sm font-medium text-gray-400"
            >
              URL
            </Label>
            <Input
              type="url"
              id="url"
              name="url"
              value={formData.url}
              onChange={handleInputChange}
              required
              className="block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
            />
          </div>
          <div>
            <label
              htmlFor="image"
              className="block text-sm font-medium text-gray-400"
            >
              Image
            </label>
            <input
              type="file"
              id="image"
              name="image"
              accept="image/*"
              onChange={handleFileChange}
              className="mt-1 block w-full cursor-pointer text-sm text-gray-400
      bg-gray-700 border border-gray-600 rounded-md shadow-sm
      file:mr-4 file:py-2 file:px-4
      file:rounded-md file:border-0
      file:text-sm file:font-semibold
      file:bg-blue-600 file:text-white
      hover:file:bg-blue-500
      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <Button
              type="submit"
              className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50"
              disabled={loading}
            >
              {loading ? "Adding..." : "Add Resource"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
