"use client";

import { useState, useEffect } from "react";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

const EditResourcePage = () => {
  const [courses, setCourses] = useState([]);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    const fetchCourses = async () => {
      const querySnapshot = await getDocs(collection(db, "youtube-resources"));
      const coursesList = querySnapshot.docs.map((doc) => ({
        firestoreId: doc.id, // 🔥 Store actual Firestore document ID
        ...doc.data(),
      }));
      setCourses(coursesList);
    };

    fetchCourses();
  }, []);

  const handleDelete = async (firestoreId) => {
    if (confirm("Are you sure you want to delete this course?")) {
      try {
        await deleteDoc(doc(db, "youtube-resources", firestoreId));
        setCourses(
          courses.filter((course) => course.firestoreId !== firestoreId)
        );
        alert("Course deleted successfully!");
      } catch (error) {
        console.error("Error deleting course:", error);
        alert("Error deleting course.");
      }
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData(course);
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
    if (!editingCourse) {
      alert("No course selected for editing.");
      return;
    }
    try {
      const courseRef = doc(db, "youtube-resources", editingCourse.firestoreId); // ✅ Use Firestore ID
      await updateDoc(courseRef, formData);
      setCourses(
        courses.map((course) =>
          course.firestoreId === editingCourse.firestoreId
            ? { ...course, ...formData }
            : course
        )
      );
      setEditingCourse(null);
      setFormData({});
      alert("Course updated successfully!");
    } catch (error) {
      console.error("Error updating course:", error);
      if (error.message.includes("No document to update")) {
        alert("Error updating course: The document may have been deleted.");
      } else {
        alert("Error updating course.");
      }
    }
  };

  return (
    <div className="bg-black/70 min-h-screen mt-12">
      <div className="container mx-auto p-4 ">
        <h1 className="text-2xl font-bold mb-4">Edit/Delete Courses</h1>

        {editingCourse ? (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2">Edit Course</h2>
            <form
              onSubmit={handleUpdate}
              className="bg-white p-8 rounded-xl shadow-md"
            >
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

              {/* Add more fields here if needed */}

              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                  Update Course
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div>
            <h2 className="text-xl font-semibold mb-2">Courses List</h2>
            <ul>
              {courses.map((course) => (
                <li
                  key={course.firestoreId}
                  className="mb-2 p-4 border bg-card rounded flex justify-between items-center"
                >
                  <span>{course.title}</span>
                  <div>
                    <button
                      onClick={() => handleEdit(course)}
                      className="bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded mr-2 transition-all"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(course.firestoreId)}
                      className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded transition-all"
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

export default EditResourcePage;
