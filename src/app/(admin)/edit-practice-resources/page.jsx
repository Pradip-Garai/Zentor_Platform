"use client";

import { useState, useEffect } from "react";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase"; // Assuming firebase.js is in lib directory

const EditPracticeResourcePage = () => {
  const [resources, setResources] = useState([]);
  const [editingResource, setEditingResource] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const querySnapshot = await getDocs(
          collection(db, "practice-resources")
        );
        const resourcesList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setResources(resourcesList);
      } catch (error) {
        console.error("Error fetching practice resources:", error);
        // Optionally show an error message to the user
      }
    };

    fetchResources();
  }, []);

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this practice resource?")) {
      try {
        await deleteDoc(doc(db, "practice-resources", id));
        setResources(resources.filter((resource) => resource.id !== id));
        alert("Practice resource deleted successfully!");
      } catch (error) {
        console.error("Error deleting practice resource:", error);
        alert("Error deleting practice resource.");
      }
    }
  };

  const handleEdit = (resource) => {
    setEditingResource(resource);
    setFormData(resource);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingResource) {
      console.error("No practice resource selected for editing.");
      alert("No practice resource selected for editing.");
      return;
    }
    try {
      const resourceRef = doc(db, "practice-resources", editingResource.id);
      await updateDoc(resourceRef, formData);
      setResources(
        resources.map((resource) =>
          resource.id === editingResource.id
            ? { ...resource, ...formData }
            : resource
        )
      );
      setEditingResource(null);
      setFormData({});
      alert("Practice resource updated successfully!");
    } catch (error) {
      console.error("Error updating practice resource:", error);
      alert("Error updating practice resource.");
    }
  };

  return (
    <div className="bg-black min-h-screen mt-12">
      <div className="container mx-auto p-4 ">
        <h1 className="text-2xl font-bold mb-4">
          Edit/Delete Practice Resources
        </h1>

        {editingResource ? (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2">
              Edit Practice Resource
            </h2>
            <form
              onSubmit={handleUpdate}
              className="bg-white p-6 rounded shadow-md"
            >
              {/* Input fields for practice resource data */}
              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="title"
                >
                  Title:
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title || ""}
                  onChange={handleInputChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                />
              </div>
              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="category"
                >
                  Category:
                </label>
                <input
                  type="text"
                  id="category"
                  name="category"
                  value={formData.category || ""}
                  onChange={handleInputChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                />
              </div>
              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="url"
                >
                  URL:
                </label>
                <input
                  type="text"
                  id="url"
                  name="url"
                  value={formData.url || ""}
                  onChange={handleInputChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                />
              </div>
              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="description"
                >
                  Description:
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description || ""}
                  onChange={handleInputChange}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  rows="4"
                ></textarea>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                  Update Resource
                </button>
                <button
                  type="button"
                  onClick={() => setEditingResource(null)}
                  className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div>
            <h2 className="text-xl font-semibold mb-2">
              Practice Resources List
            </h2>
            <ul>
              {resources.map((resource) => (
                <li
                  key={resource.id}
                  className="bg-card mb-2 p-4 border rounded flex justify-between items-center"
                >
                  <span>{resource.title}</span>
                  <div>
                    <button
                      onClick={() => handleEdit(resource)}
                      className="bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded mr-2"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(resource.id)}
                      className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default EditPracticeResourcePage;
