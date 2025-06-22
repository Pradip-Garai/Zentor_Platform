'use client';

import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';

// Assuming Cloudinary configuration is available if needed for image updates
// const CLOUDINARY_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "pradip_garai";
// const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dnppjlmjl";
// const CLOUDINARY_API = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`;

export default function EditCompanyPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCompany, setEditingCompany] = useState(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState(null);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'Companies'));
      const companiesList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCompanies(companiesList);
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
      await deleteDoc(doc(db, 'Companies', companyToDelete.id));
      toast.success(`${companyToDelete.name} deleted successfully!`);
      fetchCompanies(); // Refresh the list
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
    if (name.startsWith('sections.about.content.')) {
      const key = name.split('.').pop();
      setEditingCompany(prev => ({
        ...prev,
        sections: {
          ...prev.sections,
          about: {
            ...prev.sections.about,
            content: {
              ...prev.sections.about.content,
              [key]: value
            }
          }
        }
      }));
    } else if (name.startsWith('sections.') && name.endsWith('.content')) {
         const sectionKey = name.split('.')[1];
         setEditingCompany(prev => ({
           ...prev,
           sections: {
             ...prev.sections,
             [sectionKey]: {
               ...prev.sections[sectionKey],
               content: value.split('\n').map(s => s.trim())
             }
           }
         }));
    } else if (name === 'sections.portal.link') {
        setEditingCompany(prev => ({
            ...prev,
            sections: {
                ...prev.sections,
                portal: {
                    ...prev.sections.portal,
                    link: value
                }
            }
        }));
    } else {
      setEditingCompany(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleUpdateCompany = async () => {
    if (!editingCompany) return;
    setLoading(true);
    try {
      // Note: Image update functionality is not included in this basic version.
      // You would need to handle Cloudinary upload here if the image is changed.

      const companyRef = doc(db, 'Companies', editingCompany.id);
      await updateDoc(companyRef, {
        name: editingCompany.name,
        // Assuming logo is not updated via this form for simplicity
        // logo: editingCompany.logo, // Uncomment and add upload logic if needed
        sections: editingCompany.sections,
        // Assuming other top-level fields like rounds, syllabus, etc. are now within sections
        // If not, add them back here based on your actual data structure
      });
      toast.success(`${editingCompany.name} updated successfully!`);
      fetchCompanies(); // Refresh the list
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
    <div className="min-h-screen bg-black text-gray-300 p-6 mt-16">
      <div className="max-w-4xl mx-auto bg-gray-800 p-8 rounded-lg shadow-xl border border-gray-700">
        <h1 className="text-2xl font-bold mb-6 text-white">Edit Companies</h1>

        {loading ? (
          <p className="text-center text-gray-400">Loading companies...</p>
        ) : companies.length === 0 ? (
          <p className="text-center text-gray-400">No companies found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Company ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-gray-800 divide-y divide-gray-700">
                {companies.map(company => (
                  <tr key={company.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{company.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{company.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Button variant="outline" size="sm" className="mr-2 border-blue-500 text-blue-500 hover:bg-blue-900/20" onClick={() => handleEditClick(company)}>Edit</Button>
                      <Button variant="outline" size="sm" className="border-red-500 text-red-500 hover:bg-red-900/20" onClick={() => handleDeleteClick(company)}>Delete</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )} 

        {/* Edit Company Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="!max-w-2xl bg-gray-800 text-gray-300 border border-gray-700">
            <DialogHeader>
              <DialogTitle className="text-white">Edit Company</DialogTitle>
              <DialogDescription className="text-gray-400">
                Make changes to the company details here.
              </DialogDescription>
            </DialogHeader>
            {editingCompany && (
              <div className="space-y-4 py-4 overflow-y-auto max-h-[60vh]">
                 <div>
                    <Label htmlFor="edit-name" className="block text-sm font-medium text-gray-400">Company Name</Label>
                    <Input id="edit-name" name="name" value={editingCompany.name} onChange={handleEditFormChange} className="mt-1 block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" />
                 </div>
                 {/* Add other fields for editing based on your Company data structure */}
                 {/* Example for 'about' section (adjust names based on your structure) */}
                 {editingCompany.sections?.about?.content && Object.entries(editingCompany.sections.about.content).map(([key, value]) => (
                    <div key={key}>
                        <Label htmlFor={`edit-about-${key}`} className="block text-sm font-medium text-gray-400">About ({key})</Label>
                        <Input id={`edit-about-${key}`} name={`sections.about.content.${key}`} value={value} onChange={handleEditFormChange} className="mt-1 block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" />
                    </div>
                 ))}
                 {/* Example for sections with multiline content */}
                 {['rounds', 'syllabus', 'cutoff', 'questions'].map(sectionKey => (
                     editingCompany.sections?.[sectionKey]?.content && (
                        <div key={sectionKey}>
                            <Label htmlFor={`edit-${sectionKey}`} className="block text-sm font-medium text-gray-400">{sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1)} (one per line)</Label>
                            <Textarea id={`edit-${sectionKey}`} name={`sections.${sectionKey}.content`} value={editingCompany.sections[sectionKey].content.join('\n')} onChange={handleEditFormChange} rows={3} className="mt-1 block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" />
                        </div>
                     )
                 ))}
                 {/* Example for portal link */}
                 {editingCompany.sections?.portal?.link !== undefined && (
                    <div>
                        <Label htmlFor="edit-portal" className="block text-sm font-medium text-gray-400">Career Portal Link</Label>
                        <Input id="edit-portal" name="sections.portal.link" value={editingCompany.sections.portal.link} onChange={handleEditFormChange} className="mt-1 block w-full bg-gray-700 border-gray-600 text-white rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" />
                    </div>
                 )}

                 {/* Add input for logo if needed - requires Cloudinary upload logic */}
                 {/* <div>
                    <Label htmlFor="edit-logo" className="block text-sm font-medium text-gray-400">Company Logo</Label>
                    <Input type="file" id="edit-logo" name="logo" accept="image/*" onChange={handleEditFormChange} className="mt-1 block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-700 file:text-gray-300 hover:file:bg-gray-600 bg-gray-700 border-gray-600 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" />
                 </div> */}

              </div>
            )}
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleUpdateCompany} disabled={loading}>
                {loading ? 'Updating...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Company Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="!max-w-sm bg-gray-800 text-gray-300 border border-gray-700">
            <DialogHeader>
              <DialogTitle className="text-white">Confirm Deletion</DialogTitle>
              <DialogDescription className="text-gray-400">
                Are you sure you want to delete {companyToDelete?.name}? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={confirmDelete} disabled={loading}>
                {loading ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}