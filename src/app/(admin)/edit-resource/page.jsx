"use client";

import { useState, useEffect } from "react";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { resourcesDb } from "@/lib/firebase";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, Youtube } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import AdminProtectedRoute from "@/components/admin-protected-route";
import { LoadingScreen } from "@/components/ui/loading-screen";

const EditResourcePage = () => {
  const [courses, setCourses] = useState([]);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    // Filter courses based on search query
    const filtered = courses.filter((course) => {
      const searchRegex = new RegExp(searchQuery, "i"); // 'i' for case-insensitive search
      return searchRegex.test(course.title);
    });
    setFilteredCourses(filtered);
  }, [searchQuery, courses]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(resourcesDb, "youtube-resources"));
      const coursesList = querySnapshot.docs.map((doc) => ({
        firestoreId: doc.id,
        ...doc.data(),
      }));
      setCourses(coursesList);
      setFilteredCourses(coursesList);
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast.error("Failed to fetch courses.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData(course);
    setIsEditDialogOpen(true);
  };

  const handleDeleteClick = (course) => {
    setCourseToDelete(course);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!courseToDelete) return;
    setLoading(true);
    try {
      await deleteDoc(doc(resourcesDb, "youtube-resources", courseToDelete.firestoreId));
      toast.success(`Course deleted successfully!`);
      fetchCourses();
    } catch (error) {
      console.error("Error deleting course:", error);
      toast.error(`Failed to delete course.`);
    } finally {
      setLoading(false);
      setIsDeleteDialogOpen(false);
      setCourseToDelete(null);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleUpdateCourse = async () => {
    if (!editingCourse) return;
    setLoading(true);
    try {
      const courseRef = doc(resourcesDb, "youtube-resources", editingCourse.firestoreId);
      await updateDoc(courseRef, formData);
      toast.success(`Course updated successfully!`);
      fetchCourses();
      setIsEditDialogOpen(false);
      setEditingCourse(null);
    } catch (error) {
      console.error("Error updating course:", error);
      toast.error(`Failed to update course.`);
    } finally {
      setLoading(false);
    }
  };

  if (loading && courses.length === 0) {
    return <LoadingScreen message="Loading courses..." />;
  }

  return (
    <div className="min-h-screen bg-black p-6 pt-24">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2 relative inline-block">
            <span className="relative z-10">Edit YouTube Resources</span>
            <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-white z-0"></span>
          </h1>
          <p className="text-gray-400 font-light">
            Manage all YouTube learning resources
          </p>
        </div>

        {/* Search Input */}
        <div className="mb-6 flex items-center space-x-2">
          <Search className="h-5 w-5 text-gray-500" />
          <Input
            type="text"
            placeholder="Search resources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-black border-gray-800 text-white focus:ring-white focus:border-white"
          />
        </div>

        {/* Main Content */}
        <div className="bg-black border border-gray-800 rounded-xl shadow-2xl shadow-black/50 overflow-hidden hover:border-white/20 transition-all duration-300">
          {loading ? (
            <div className="flex justify-center items-center p-12">
              <div className="animate-pulse flex flex-col items-center">
                <div className="h-12 w-12 rounded-full bg-white/20 mb-4"></div>
                <p className="text-gray-400">Loading resources...</p>
              </div>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No YouTube resources found in database
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-800">
                <thead className="bg-black">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      URL
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800 bg-black">
                  {filteredCourses.map((course) => (
                    <tr
                      key={course.firestoreId}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {course.title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 truncate max-w-xs">
                        {course.url}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-white/30 text-white hover:bg-white/10 hover:text-white hover:border-white"
                          onClick={() => handleEdit(course)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-500/30 text-red-300 hover:bg-red-500/10 hover:text-red-200 hover:border-red-500/50"
                          onClick={() => handleDeleteClick(course)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Edit Course Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="!max-w-2xl bg-black border border-gray-800 rounded-xl shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-white text-xl">
                Edit YouTube Resource
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Update the resource details below
              </DialogDescription>
            </DialogHeader>
            {editingCourse && (
              <div className="space-y-4 py-4">
                <div>
                  <Label
                    htmlFor="edit-title"
                    className="block text-sm font-medium text-gray-400 mb-2"
                  >
                    Title
                  </Label>
                  <Input
                    id="edit-title"
                    name="title"
                    value={formData.title || ""}
                    onChange={handleInputChange}
                    className="w-full bg-black border-gray-800 text-white focus:ring-white focus:border-white"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="edit-url"
                    className="block text-sm font-medium text-gray-400 mb-2"
                  >
                    URL
                  </Label>
                  <Input
                    id="edit-url"
                    name="url"
                    value={formData.url || ""}
                    onChange={handleInputChange}
                    className="w-full bg-black border-gray-800 text-white focus:ring-white focus:border-white"
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
                className="border-gray-800 text-gray-300 hover:bg-white/10 hover:text-white hover:border-white"
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpdateCourse}
                disabled={loading}
                className="bg-white hover:bg-gray-200 text-black"
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-black"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Updating...
                  </span>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Course Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="!max-w-sm bg-black border border-gray-800 rounded-xl shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-white text-xl">
                Confirm Deletion
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Are you sure you want to delete{" "}
                <span className="font-medium text-white">
                  {courseToDelete?.title}
                </span>
                ? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsDeleteDialogOpen(false)}
                className="border-gray-800 text-gray-300 hover:bg-white/10 hover:text-white hover:border-white"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmDelete}
                disabled={loading}
                className="bg-red-500 hover:bg-red-600 text-white"
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Deleting...
                  </span>
                ) : (
                  "Delete"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

const ProtectedEditResourcePage = () => {
  return (
    <AdminProtectedRoute>
      <EditResourcePage />
    </AdminProtectedRoute>
  );
};

export default ProtectedEditResourcePage;
