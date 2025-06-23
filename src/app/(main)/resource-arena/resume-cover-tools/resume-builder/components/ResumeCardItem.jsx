'use client';

import { Loader2Icon, MoreVertical } from 'lucide-react'
import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from 'sonner'
import { getFirestore, doc, deleteDoc } from 'firebase/firestore';
import '@/lib/firebase';

function ResumeCardItem({ resume, refreshData }) {
  const router = useRouter();
  const [openAlert, setOpenAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const db = getFirestore();

  const onDelete = async () => {
    setLoading(true);
    try {
      await deleteDoc(doc(db, 'resumes', resume._id || resume.id));
      toast('Resume Deleted!');
      refreshData();
      setLoading(false);
      setOpenAlert(false);
    } catch (error) {
      console.error("Error deleting resume:", error);
      setLoading(false);
      toast.error('Failed to delete resume.');
    }
  };

  return (
    <div className=''>
      <Link href={`/dashboard/resume/${resume._id || resume.id}/edit`}>
        <div className='p-14  bg-gradient-to-b
          from-pink-100 via-purple-200 to-blue-200
        h-[280px] 
          rounded-t-lg border-t-4
        '
          style={{
            borderColor: resume?.themeColor || "#9f5bff"
          }}
        >
          <div className='flex items-center justify-center h-[180px] '>
            <img src="/cv.png" width={80} height={80} />
          </div>
        </div>
      </Link>
      <div className='border p-3 flex justify-between  text-white rounded-b-lg shadow-lg'
        style={{
          background: resume?.themeColor
        }}>
        <h2 className='text-sm'>{resume.title}</h2>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <MoreVertical className='h-4 w-4 cursor-pointer' />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/resume/${resume._id || resume.id}/edit`)}>Edit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push(`/my-resume/${resume._id || resume.id}/view`)}>View</DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push(`/my-resume/${resume._id || resume.id}/view`)}>Download</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setOpenAlert(true)}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <AlertDialog open={openAlert}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your resume
                and remove your data from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setOpenAlert(false)}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={onDelete} disabled={loading}>
                {loading ? <Loader2Icon className='animate-spin' /> : 'Delete'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

export default ResumeCardItem