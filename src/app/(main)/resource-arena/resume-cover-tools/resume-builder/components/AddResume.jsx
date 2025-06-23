'use client';

import { Loader2, PlusSquare } from 'lucide-react'
import React, { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { v4 as uuidv4 } from 'uuid';
// import GlobalApi from './../../../service/GlobalApi' // Remove old API
import { useRouter } from 'next/navigation';
import { toast } from 'sonner'
import { getAuth } from 'firebase/auth';
import '@/lib/firebase'; // Ensure Firebase is initialized

function AddResume() {
    const [openDialog, setOpenDialog] = useState(false)
    const [resumeTitle, setResumeTitle] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const auth = getAuth();

    const validateInput = () => {
        if (!resumeTitle.trim()) {
            toast.error('Please enter a resume title');
            return false;
        }
        if (!auth.currentUser?.email) {
            toast.error('User email not available');
            return false;
        }
        return true;
    };

    const resetForm = () => {
        setResumeTitle('');
        setLoading(false);
        setOpenDialog(false);
    };

    const onCreate = async () => {
        if (!validateInput()) return;
        try {
            setLoading(true);
            const uuid = uuidv4();
            const data = {
                title: resumeTitle.trim(),
                resumeId: uuid,
                userEmail: auth.currentUser.email,
                userName: auth.currentUser.displayName || '',
                personalDetails: {
                    firstName: '',
                    lastName: '',
                    jobTitle: '',
                    address: '',
                    phone: '',
                    email: auth.currentUser.email,
                },
                summery: '',
                experience: [],
                education: [],
                skills: [],
                themeColor: '#9f5bff',
                createdAt: new Date().toISOString(),
            };
            // Use API route instead of direct Firestore
            const resp = await fetch('/api/resume-builder', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await resp.json();
            if (result.id) {
                toast.success('Resume created successfully!');
                resetForm();
                router.push(`resume-builder/resume/${result.id}/edit`);
            } else {
                throw new Error('Failed to create resume');
            }
        } catch (error) {
            console.error("Error creating resume:", error);
            toast.error(error.message || 'Failed to create resume. Please try again.');
            setLoading(false);
        }
    }

    return (
        <div>
            <div 
                className='p-14 py-24 border items-center flex justify-center bg-secondary rounded-lg h-[280px] hover:scale-105 transition-all hover:shadow-md cursor-pointer border-dashed'
                onClick={() => setOpenDialog(true)}
            >
                <PlusSquare className="h-8 w-8" />
            </div>
            <Dialog open={openDialog} onOpenChange={(open) => {
                if (!open) resetForm();
                setOpenDialog(open);
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Create New Resume</DialogTitle>
                        <DialogDescription>
                            Add a title for your new resume. This will help you identify it later.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="mt-2">
                        <Input 
                            className="my-2"
                            placeholder="Ex. Full Stack Developer Resume"
                            value={resumeTitle}
                            onChange={e => setResumeTitle(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && !loading && resumeTitle.trim() && onCreate()}
                        />
                    </div>
                    <div className='flex justify-end gap-3'>
                        <Button 
                            onClick={() => resetForm()} 
                            variant="ghost"
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <Button
                            disabled={!resumeTitle.trim() || loading}
                            onClick={onCreate}
                            className="min-w-[80px]"
                        >
                            {loading ? <Loader2 className='animate-spin' /> : 'Create'}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default AddResume