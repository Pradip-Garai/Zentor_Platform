"use client";

import React, { useState, useEffect } from "react";
import {
  collection,
  getDocs,
  doc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { resourcesDb } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Search } from "lucide-react";
import AdminProtectedRoute from "@/components/admin-protected-route";

function EditCompanyPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCompany, setEditingCompany] = useState(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredCompanies, setFilteredCompanies] = useState([]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    // Filter companies based on search query
    const filtered = companies.filter((company) => {
      const searchRegex = new RegExp(searchQuery, "i"); // 'i' for case-insensitive search
      return searchRegex.test(company.name);
    });
    setFilteredCompanies(filtered);
  }, [searchQuery, companies]);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(resourcesDb, "Companies"));
      const companiesList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setCompanies(companiesList);
      setFilteredCompanies(companiesList); // Initialize filtered companies with all companies
    } catch (error) {
      console.error("Error fetching companies:", error);
      toast.error("Failed to fetch companies.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (company) => {
    setCompanyToDelete(company);
    setIsDeleteDialogOpen(true);
  };

  const handleEditClick = (company) => {
    setEditingCompany(company);
    setIsEditDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!companyToDelete) return;
    setLoading(true);
    try {
      await deleteDoc(doc(resourcesDb, "Companies", companyToDelete.id));
      toast.success(`${companyToDelete.name} deleted successfully!`);
      fetchCompanies();
    } catch (error) {
      console.error("Error deleting company:", error);
      toast.error(`Failed to delete ${companyToDelete.name}.`);
    } finally {
      setLoading(false);
      setIsDeleteDialogOpen(false);
      setCompanyToDelete(null);
    }
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("sections.about.content.")) {
      const key = name.split(".").pop();
      setEditingCompany((prev) => ({
        ...prev,
        sections: {
          ...prev.sections,
          about: {
            ...prev.sections.about,
            content: {
              ...prev.sections.about.content,
              [key]: value,
            },
          },
        },
      }));
    } else if (name.startsWith("sections.") && name.endsWith(".content")) {
      const sectionKey = name.split(".")[1];
      setEditingCompany((prev) => ({
        ...prev,
        sections: {
          ...prev.sections,
          [sectionKey]: {
            ...prev.sections[sectionKey],
            content: value.split("\n").map((s) => s.trim()),
          },
        },
      }));
    } else if (name === "sections.portal.link") {
      setEditingCompany((prev) => ({
        ...prev,
        sections: {
          ...prev.sections,
          portal: {
            ...prev.sections.portal,
            link: value,
          },
        },
      }));
    } else {
      setEditingCompany((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleUpdateCompany = async () => {
    if (!editingCompany) return;
    setLoading(true);
    try {
      const companyRef = doc(resourcesDb, "Companies", editingCompany.id);
      await updateDoc(companyRef, {
        name: editingCompany.name,
        sections: editingCompany.sections,
      });
      toast.success(`${editingCompany.name} updated successfully!`);
      fetchCompanies();
      setIsEditDialogOpen(false);
      setEditingCompany(null);
    } catch (error) {
      console.error("Error updating company:", error);
      toast.error(`Failed to update ${editingCompany.name}.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black p-6 pt-24">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2 relative inline-block">
            <span className="relative z-10">Edit Companies</span>
            <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-white z-0"></span>
          </h1>
          <p className="text-gray-400 font-light">
            Manage all company information
          </p>
        </div>

        {/* Search Input */}
        <div className="mb-6 flex items-center space-x-2">
          <Search className="h-5 w-5 text-gray-500" />
          <Input
            type="text"
            placeholder="Search companies..."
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
                <p className="text-gray-400">Loading companies...</p>
              </div>
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No companies found in database
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-800">
                <thead className="bg-black">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Company ID
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800 bg-black">
                  {filteredCompanies.map((company) => (
                    <tr
                      key={company.id}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-200">
                        {company.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {company.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-white/30 text-white hover:bg-white/10 hover:text-white hover:border-white"
                          onClick={() => handleEditClick(company)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-500/30 text-red-300 hover:bg-red-500/10 hover:text-red-200 hover:border-red-500/50"
                          onClick={() => handleDeleteClick(company)}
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

        {/* Edit Company Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="!max-w-2xl bg-black border border-gray-800 rounded-xl shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-white text-xl">
                Edit Company
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Update the company details below
              </DialogDescription>
            </DialogHeader>
            {editingCompany && (
              <div className="space-y-4 py-4 overflow-y-auto max-h-[60vh] pr-2">
                <div>
                  <Label
                    htmlFor="edit-name"
                    className="block text-sm font-medium text-gray-400 mb-2"
                  >
                    Company Name
                  </Label>
                  <Input
                    id="edit-name"
                    name="name"
                    value={editingCompany.name}
                    onChange={handleEditFormChange}
                    className="w-full bg-black border-gray-800 text-white focus:ring-white focus:border-white"
                  />
                </div>

                {/* About Section */}
                {editingCompany.sections?.about?.content &&
                  Object.entries(editingCompany.sections.about.content).map(
                    ([key, value]) => (
                      <div key={key}>
                        <Label
                          htmlFor={`edit-about-${key}`}
                          className="block text-sm font-medium text-gray-400 mb-2"
                        >
                          About ({key})
                        </Label>
                        <Input
                          id={`edit-about-${key}`}
                          name={`sections.about.content.${key}`}
                          value={value}
                          onChange={handleEditFormChange}
                          className="w-full bg-black border-gray-800 text-white focus:ring-white focus:border-white"
                        />
                      </div>
                    )
                  )}

                {/* Other Sections */}
                {["rounds", "syllabus", "cutoff", "questions"].map(
                  (sectionKey) =>
                    editingCompany.sections?.[sectionKey]?.content && (
                      <div key={sectionKey}>
                        <Label
                          htmlFor={`edit-${sectionKey}`}
                          className="block text-sm font-medium text-gray-400 mb-2"
                        >
                          {sectionKey.charAt(0).toUpperCase() +
                            sectionKey.slice(1)}{" "}
                          (one per line)
                        </Label>
                        <Textarea
                          id={`edit-${sectionKey}`}
                          name={`sections.${sectionKey}.content`}
                          value={editingCompany.sections[
                            sectionKey
                          ].content.join("\n")}
                          onChange={handleEditFormChange}
                          rows={3}
                          className="w-full bg-black border-gray-800 text-white focus:ring-white focus:border-white"
                        />
                      </div>
                    )
                )}

                {/* Portal Link */}
                {editingCompany.sections?.portal?.link !== undefined && (
                  <div>
                    <Label
                      htmlFor="edit-portal"
                      className="block text-sm font-medium text-gray-400 mb-2"
                    >
                      Career Portal Link
                    </Label>
                    <Input
                      id="edit-portal"
                      name="sections.portal.link"
                      value={editingCompany.sections.portal.link}
                      onChange={handleEditFormChange}
                      className="w-full bg-black border-gray-800 text-white focus:ring-white focus:border-white"
                    />
                  </div>
                )}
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
                onClick={handleUpdateCompany}
                disabled={loading}
                className="bg-white hover:bg-gray-200 text-black"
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
                    Updating...
                  </span>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Company Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="!max-w-sm bg-black border border-gray-800 rounded-xl shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-white text-xl">
                Confirm Deletion
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Are you sure you want to delete{" "}
                <span className="font-medium text-white">
                  {companyToDelete?.name}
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
                variant="destructive"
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
}

const ProtectedEditCompanyPage = () => {
  return (
    <AdminProtectedRoute>
      <EditCompanyPage />
    </AdminProtectedRoute>
  );
};

export default ProtectedEditCompanyPage;
