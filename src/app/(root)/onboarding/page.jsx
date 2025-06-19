'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { industries } from '@/data/industries';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function OnboardingPage() {
    const router = useRouter();
    const { user, updateUserProfile } = useAuth(); const [activeTab, setActiveTab] = useState('student');
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');    // Student form state
    const [studentData, setStudentData] = useState({
        college: '',
        degree: '',
        field: '',
        gradYear: '',
        currentYear: '',
        skills: '',
        bio: '',
        industry: '',
        specialization: '',
    });    // Professional form state
    const [professionalData, setProfessionalData] = useState({
        company: '',
        position: '',
        yearsOfExperience: '',
        isFresher: false,
        industry: '',
        specialization: '',
        skills: '',
        bio: '',
    });    // Freelancer form state
    const [freelancerData, setFreelancerData] = useState({
        yearsOfExperience: '',
        expertise: '',
        skills: '',
        bio: '',
        industry: '',
        specialization: '',
    });
    // Redirect if not logged in or if profile is already complete
    useEffect(() => {
        if (!user && !loading) {
            router.push('/auth/signin');
            return;
        }

        if (user && user.profileCompleted) {
            router.push('/resource-arena');
        }
    }, [user, loading, router]);

    const handleStudentChange = (e) => {
        const { name, value } = e.target;
        setStudentData({
            ...studentData,
            [name]: value,
        });
    };

    const handleProfessionalChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Create updated data object
        const updatedData = {
            ...professionalData,
            [name]: type === 'checkbox' ? checked : value,
        };

        // If the fresher checkbox was just checked, set years of experience to 0 and clear company/position
        if (name === 'isFresher' && checked) {
            updatedData.yearsOfExperience = '0';
            updatedData.company = '';
            updatedData.position = '';
        }

        setProfessionalData(updatedData);
    };

    const handleFreelancerChange = (e) => {
        const { name, value } = e.target;
        setFreelancerData({
            ...freelancerData,
            [name]: value,
        });
    };

    const handleTabChange = (value) => {
        setActiveTab(value);
        // Reset error messages when switching tabs
        setErrorMessage('');
        setSuccessMessage('');
    };    const validateForm = (data, userType) => {
        // Required fields for all types
        const requiredFields = ['skills', 'bio'];
        
        if (userType !== 'freelancer') {
            requiredFields.push('industry', 'specialization');
        }
        
        // Add specific required fields based on user type
        if (userType === 'student') {
            requiredFields.push('college', 'degree', 'field', 'gradYear', 'currentYear');
        } else if (userType === 'professional') {
            // If not a fresher, require company and position
            if (!data.isFresher) {
                requiredFields.push('company', 'position');
            }
            requiredFields.push('yearsOfExperience');
        } else if (userType === 'freelancer') {
            requiredFields.push('yearsOfExperience', 'expertise');
        }

        // Check for empty required fields
        const missingFields = requiredFields.filter(field => {
            // Special handling for numeric fields like yearsOfExperience
            if (typeof data[field] === 'number') {
                return false; // Numbers are valid even if 0
            }
            return !data[field];
        });
        
        if (missingFields.length > 0) {
            setErrorMessage(`Please fill in all required fields: ${missingFields.join(', ')}`);
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            if (!user) {
                setErrorMessage('You must be logged in to complete your profile');
                setLoading(false);
                return;
            } let formData;
            let userType;

            // Determine which form data to use based on active tab
            if (activeTab === 'student') {
                formData = studentData;
                userType = 'student';
            } else if (activeTab === 'professional') {
                formData = professionalData;
                userType = 'professional';
            } else if (activeTab === 'freelancer') {
                formData = freelancerData;
                userType = 'freelancer';
            }

            // Validate form
            if (!validateForm(formData, userType)) {
                setLoading(false);
                return;
            }

            // Prepare user profile data
            const profileData = {
                ...formData,
                userType,
                profileCompleted: true,
                updatedAt: new Date(),
            };            // Update user profile if needed (keeping existing displayName)
            if (user?.displayName) {
                await updateUserProfile({
                    displayName: user.displayName,
                });
            }

            // Then update Firestore document with all profile data
            const userRef = doc(db, "users", user.uid);
            await setDoc(userRef, profileData, { merge: true });

            setSuccessMessage('Profile completed successfully!');

            // Redirect to dashboard after a short delay
            setTimeout(() => {
                router.push('/resource-arena');
            }, 2000);

        } catch (error) {
            console.error('Error updating profile:', error);
            setErrorMessage('Failed to update profile. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Get all industry options
    const industryOptions = industries.map(industry => (
        <option key={industry.id} value={industry.id}>{industry.name}</option>
    ));

    // Get specialization options based on selected industry
    const getSpecializationOptions = (industryId) => {
        const selectedIndustry = industries.find(ind => ind.id === industryId);
        if (!selectedIndustry) return [];

        return selectedIndustry.subIndustries.map((spec, index) => (
            <option key={index} value={spec}>{spec}</option>
        ));
    };
    // Get student specializations
    const studentSpecializations = studentData.industry ?
        getSpecializationOptions(studentData.industry) : [];

    // Get professional specializations
    const professionalSpecializations = professionalData.industry ?
        getSpecializationOptions(professionalData.industry) : [];

    // Get freelancer specializations
    const freelancerSpecializations = freelancerData.industry ?
        getSpecializationOptions(freelancerData.industry) : [];

    return (
        <div className="flex min-h-screen p-4 md:p-8">
            <div className="w-full max-w-4xl mx-auto">
                <div className="rounded-lg border bg-background/50 p-6 md:p-8 shadow-sm">
                    <h1 className="text-3xl font-bold mb-2">Complete Your Profile</h1>
                    <p className="text-muted-foreground mb-6">
                        Help us personalize your experience by sharing some information about yourself.
                    </p>

                    {errorMessage && (
                        <div className="bg-destructive/10 text-destructive p-3 rounded-md mb-6">
                            {errorMessage}
                        </div>
                    )}

                    {successMessage && (
                        <div className="bg-green-100 text-green-800 p-3 rounded-md mb-6">
                            {successMessage}
                        </div>
                    )}          <Tabs value={activeTab} onValueChange={handleTabChange} className="mb-6">
                        <TabsList className="grid grid-cols-3 mb-8">
                            <TabsTrigger value="student">I'm a Student</TabsTrigger>
                            <TabsTrigger value="professional">I'm a Professional</TabsTrigger>
                            <TabsTrigger value="freelancer">I'm a Freelancer</TabsTrigger>
                        </TabsList>

                        <TabsContent value="student">
                            <form onSubmit={handleSubmit} className="space-y-6">                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="student-college">College/University</Label>
                                        <Input
                                            id="student-college"
                                            name="college"
                                            value={studentData.college}
                                            onChange={handleStudentChange}
                                            placeholder="Enter your college or university"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="student-degree">Degree</Label>
                                        <Input
                                            id="student-degree"
                                            name="degree"
                                            value={studentData.degree}
                                            onChange={handleStudentChange}
                                            placeholder="e.g., Bachelor's, Master's, Ph.D."
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="student-field">Field of Study</Label>
                                        <Input
                                            id="student-field"
                                            name="field"
                                            value={studentData.field}
                                            onChange={handleStudentChange}
                                            placeholder="e.g., Computer Science, Engineering"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="student-gradYear">Expected Graduation Year</Label>
                                        <Input
                                            id="student-gradYear"
                                            name="gradYear"
                                            value={studentData.gradYear}
                                            onChange={handleStudentChange}
                                            placeholder="e.g., 2026"
                                            type="number"
                                            min="2023"
                                            max="2030"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="student-currentYear">Current Year</Label>
                                        <select
                                            id="student-currentYear"
                                            name="currentYear"
                                            value={studentData.currentYear}
                                            onChange={handleStudentChange}
                                            className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm"
                                            required
                                        >
                                            <option value="">Select Year</option>
                                            <option value="1">1st Year</option>
                                            <option value="2">2nd Year</option>
                                            <option value="3">3rd Year</option>
                                            <option value="4">4th Year</option>
                                            <option value="5">5th Year</option>
                                            <option value="6">6th Year</option>
                                            <option value="7">7th Year</option>
                                            <option value="8">8th Year</option>
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="student-industry">Industry of Interest</Label>
                                        <select
                                            id="student-industry"
                                            name="industry"
                                            value={studentData.industry}
                                            onChange={handleStudentChange}
                                            className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm"
                                            required
                                        >
                                            <option value="">Select Industry</option>
                                            {industryOptions}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="student-specialization">Specialization</Label>
                                        <select
                                            id="student-specialization"
                                            name="specialization"
                                            value={studentData.specialization}
                                            onChange={handleStudentChange}
                                            className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm"
                                            required
                                            disabled={!studentData.industry}
                                        >
                                            <option value="">Select Specialization</option>
                                            {studentSpecializations}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="student-skills">Skills</Label>
                                        <Input
                                            id="student-skills"
                                            name="skills"
                                            value={studentData.skills}
                                            onChange={handleStudentChange}
                                            placeholder="e.g., Python, JavaScript, Project Management"
                                            required
                                        />
                                        <p className="text-xs text-muted-foreground">Separate multiple skills with commas</p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="student-bio">Professional Bio</Label>
                                    <Textarea
                                        id="student-bio"
                                        name="bio"
                                        value={studentData.bio}
                                        onChange={handleStudentChange}
                                        placeholder="Tell us about your background, interests, and career goals..."
                                        rows={4}
                                        required
                                    />
                                </div>

                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? 'Saving...' : 'Complete Profile'}
                                </Button>
                            </form>
                        </TabsContent>                        <TabsContent value="professional">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="mb-6">
                                    <div className="flex items-center mb-2">
                                        <input
                                            type="checkbox"
                                            id="prof-fresher"
                                            name="isFresher"
                                            className="h-5 w-5 rounded border-gray-300 mr-2"
                                            checked={professionalData.isFresher}
                                            onChange={handleProfessionalChange}
                                        />
                                        <Label htmlFor="prof-fresher" className="text-base font-medium">I'm a fresher (no work experience yet)</Label>
                                    </div>
                                </div>                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                    <div className="space-y-2">
                                        <Label htmlFor="prof-company">Current Company</Label>
                                        <Input
                                            id="prof-company"
                                            name="company"
                                            value={professionalData.company}
                                            onChange={handleProfessionalChange}
                                            placeholder={professionalData.isFresher ? "Not applicable for freshers" : "Enter your current company"}
                                            required={!professionalData.isFresher}
                                            disabled={professionalData.isFresher}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="prof-position">Current Position</Label>
                                        <Input
                                            id="prof-position"
                                            name="position"
                                            value={professionalData.position}
                                            onChange={handleProfessionalChange}
                                            placeholder={professionalData.isFresher ? "Not applicable for freshers" : "e.g., Software Engineer, Project Manager"}
                                            required={!professionalData.isFresher}
                                            disabled={professionalData.isFresher}
                                        />
                                    </div>                                    <div className="space-y-2">
                                        <Label htmlFor="prof-yearsOfExperience">Years of Experience</Label>
                                        <Input
                                            id="prof-yearsOfExperience"
                                            name="yearsOfExperience"
                                            value={professionalData.isFresher ? '0' : professionalData.yearsOfExperience}
                                            onChange={handleProfessionalChange}
                                            placeholder="e.g., 3"
                                            type="number"
                                            min="0"
                                            required
                                            disabled={professionalData.isFresher}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="prof-industry">Industry</Label>
                                        <select
                                            id="prof-industry"
                                            name="industry"
                                            value={professionalData.industry}
                                            onChange={handleProfessionalChange}
                                            className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm"
                                            required
                                        >
                                            <option value="">Select Industry</option>
                                            {industryOptions}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="prof-specialization">Specialization</Label>
                                        <select
                                            id="prof-specialization"
                                            name="specialization"
                                            value={professionalData.specialization}
                                            onChange={handleProfessionalChange}
                                            className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm"
                                            required
                                            disabled={!professionalData.industry}
                                        >
                                            <option value="">Select Specialization</option>
                                            {professionalSpecializations}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="prof-skills">Skills</Label>
                                        <Input
                                            id="prof-skills"
                                            name="skills"
                                            value={professionalData.skills}
                                            onChange={handleProfessionalChange}
                                            placeholder="e.g., Python, React, DevOps, Leadership"
                                            required
                                        />
                                        <p className="text-xs text-muted-foreground">Separate multiple skills with commas</p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="prof-bio">Professional Bio</Label>
                                    <Textarea
                                        id="prof-bio"
                                        name="bio"
                                        value={professionalData.bio}
                                        onChange={handleProfessionalChange}
                                        placeholder="Share your professional background, expertise, and career highlights..."
                                        rows={4}
                                        required
                                    />
                                </div>

                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? 'Saving...' : 'Complete Profile'}
                                </Button>
                            </form>
                        </TabsContent>

                        <TabsContent value="freelancer">
                            <form onSubmit={handleSubmit} className="space-y-6">                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="freelancer-yearsOfExperience">Years of Experience</Label>
                                        <Input
                                            id="freelancer-yearsOfExperience"
                                            name="yearsOfExperience"
                                            value={freelancerData.yearsOfExperience}
                                            onChange={handleFreelancerChange}
                                            placeholder="e.g., 3"
                                            type="number"
                                            min="0"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="freelancer-expertise">Area of Expertise</Label>
                                        <Input
                                            id="freelancer-expertise"
                                            name="expertise"
                                            value={freelancerData.expertise}
                                            onChange={handleFreelancerChange}
                                            placeholder="e.g., Web Development, Graphic Design, Content Writing"
                                            required
                                        />
                                    </div>


                                    <div className="space-y-2">
                                        <Label htmlFor="freelancer-industry">Industry Focus</Label>
                                        <select
                                            id="freelancer-industry"
                                            name="industry"
                                            value={freelancerData.industry}
                                            onChange={handleFreelancerChange}
                                            className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm"
                                            required
                                        >
                                            <option value="">Select Industry</option>
                                            {industryOptions}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="freelancer-specialization">Specialization</Label>
                                        <select
                                            id="freelancer-specialization"
                                            name="specialization"
                                            value={freelancerData.specialization}
                                            onChange={handleFreelancerChange}
                                            className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm"
                                            required
                                            disabled={!freelancerData.industry}
                                        >
                                            <option value="">Select Specialization</option>
                                            {freelancerData.industry ? getSpecializationOptions(freelancerData.industry) : null}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="freelancer-skills">Skills</Label>
                                        <Input
                                            id="freelancer-skills"
                                            name="skills"
                                            value={freelancerData.skills}
                                            onChange={handleFreelancerChange}
                                            placeholder="e.g., React, Python, SEO, Photoshop"
                                            required
                                        />
                                        <p className="text-xs text-muted-foreground">Separate multiple skills with commas</p>
                                    </div>

                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="freelancer-bio">Professional Bio</Label>
                                    <Textarea
                                        id="freelancer-bio"
                                        name="bio"
                                        value={freelancerData.bio}
                                        onChange={handleFreelancerChange}
                                        placeholder="Share your expertise, experience, and the type of projects you work on..."
                                        rows={4}
                                        required
                                    />
                                </div>

                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? 'Saving...' : 'Complete Profile'}
                                </Button>
                            </form>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
