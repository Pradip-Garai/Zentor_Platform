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

export default function AddPracticeResourcePage() {
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    url: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSelectChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Add resource details to Firebase
      await addDoc(collection(resourcesDb, "practice-resources"), {
        title: formData.title,
        category: formData.category,
        url: formData.url,
        description: formData.description,
        createdAt: new Date(), // Add a timestamp
      });

      toast.success("Practice resource added successfully!");
      // Clear form
      setFormData({
        title: "",
        category: "",
        url: "",
        description: "",
      });
    } catch (error) {
      console.error("Error adding practice resource:", error);
      toast.error(`Failed to add practice resource: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black/80 text-gray-300 p-6 mt-16">
      <div className="max-w-2xl mx-auto bg-black/10 p-8 rounded-lg shadow-xl border border-gray-700">
        <h1 className="text-2xl font-bold mb-6 text-white">
          Add New Practice Resource
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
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
              className=" block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
            />
          </div>
          <div>
            <Label
              htmlFor="description"
              className="block text-sm font-medium text-gray-400"
            >
              Description
            </Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              className="mt-1 block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
              rows={4}
            />
          </div>

          <div>
            <Button
              type="submit"
              className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50"
              disabled={loading}
            >
              {loading ? "Adding..." : "Add Practice Resource"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
