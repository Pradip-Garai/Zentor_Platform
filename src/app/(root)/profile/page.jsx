'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { industries } from '@/data/industries';
import { updatePassword, deleteUser, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProfileImage } from '@/components/ui/profile-image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertCircle, Check, Lock, Eye, EyeOff, Briefcase, GraduationCap, Code, UserRound, Loader2, Upload } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import Link from 'next/link';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingScreen } from '@/components/ui/loading-screen';

// Cloudinary configuration
const CLOUDINARY_UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET_SOUMO || 'soumodip';
const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_NAME_SOUMO || 'dzjnkx34b';
const CLOUDINARY_API = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`;

export default function ProfilePage() {
  // Auth provider state
  const [authProvider, setAuthProvider] = useState('');
  const { user, loading, updateUserProfile } = useAuth();
  const router = useRouter();

  // Profile state variables
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [joinedDate, setJoinedDate] = useState('');

  // Image upload state
  const [profileImage, setProfileImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);

  // Additional profile data
  const [userType, setUserType] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [industry, setIndustry] = useState('');

  // Student-specific fields
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [field, setField] = useState('');
  const [gradYear, setGradYear] = useState('');
  const [currentYear, setCurrentYear] = useState('');

  // Professional-specific fields
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [isFresher, setIsFresher] = useState(false);

  // Freelancer-specific fields
  const [expertise, setExpertise] = useState('');

  // Password state variables
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [changingPassword, setChangingPassword] = useState(false); const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);

  // Account deletion states
  const [deletionPassword, setDeletionPassword] = useState('');
  const [deletionDialogOpen, setDeletionDialogOpen] = useState(false);
  const [deletionError, setDeletionError] = useState('');
  const [confirmationDialogOpen, setConfirmationDialogOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Add loading state for Firestore profile fetch
  const [profileLoading, setProfileLoading] = useState(true);

  // Re-authentication states
  const [showReauthDialog, setShowReauthDialog] = useState(false);
  const [reauthPassword, setReauthPassword] = useState('');
  const [reauthError, setReauthError] = useState('');
  const [reauthLoading, setReauthLoading] = useState(false);

  // Handle switching between user types for showing different fields
  const handleUserTypeChange = (value) => {
    setUserType(value);
  };
  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/signin');
    }

    if (user) {
      setDisplayName(user.displayName || '');
      setEmail(user.email || '');
      setPhotoURL(user.photoURL || '');
      setPhoneNumber(user.phoneNumber || '');

      // Try to get all user details from Firestore
      const fetchUserDetails = async () => {
        setProfileLoading(true);
        try {
          const userRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userRef);

          if (userDoc.exists()) {
            const userData = userDoc.data();

            // Set joined date
            if (userData.createdAt) {
              // Handle both Firestore Timestamp and regular Date objects
              const date = userData.createdAt.toDate ?
                userData.createdAt.toDate() :
                new Date(userData.createdAt);

              setJoinedDate(date.toLocaleDateString());
            }

            // Set common fields
            setUserType(userData.userType || '');
            setBio(userData.bio || '');
            setSkills(userData.skills || '');
            setSpecialization(userData.specialization || '');
            setIndustry(userData.industry || '');
            // Set auth provider (from Firestore, fallback to user.providerData if needed)
            if (userData.provider) {
              setAuthProvider(userData.provider);
            } else if (userData.authProvider) {
              setAuthProvider(userData.authProvider);
            } else if (user && user.providerData && user.providerData.length > 0) {
              setAuthProvider(user.providerData[0].providerId);
            } else {
              setAuthProvider('');
            }

            // Set all fields regardless of user type so they're available if user changes type
            setCollege(userData.college || '');
            setDegree(userData.degree || '');
            setField(userData.field || '');
            setGradYear(userData.gradYear || '');
            setCurrentYear(userData.currentYear || '');
            setCompany(userData.company || '');
            setPosition(userData.position || '');
            setYearsOfExperience(userData.yearsOfExperience || '');
            setIsFresher(userData.isFresher || false);
            setExpertise(userData.expertise || '');
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        } finally {
          setProfileLoading(false);
        }
      };

      fetchUserDetails();
    } else {
      setProfileLoading(false);
    }
  }, [user, loading, router]); const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Clear previous errors/success messages
      setError('');
      setSuccess('');
      // Validate file type
      const validImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!validImageTypes.includes(file.type)) {
        toast.error("Please select a valid image file (JPEG, PNG, GIF, or WEBP)");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }

      // Set profile image for preview
      setProfileImage(file);

      // Automatically upload the image as soon as it's selected
      try {
        const uploadedUrl = await uploadImageToCloudinary(file);
        if (uploadedUrl) {          // Update user profile with the new photo URL
          await updateUserProfile({ photoURL: uploadedUrl });
          toast.success("Profile photo updated successfully");
          // Close the dialog after successful upload
          setImageDialogOpen(false);
        }
      } catch (error) {
        console.error("Error automatically uploading profile image:", error);
        toast.error("Failed to upload profile image. Please try again.");
      }
    }
  };
  const handleDeleteProfilePhoto = async () => {
    try {
      setError('');
      setSuccess('');
      setUploadingImage(true);
      // Update user profile with null photo URL
      await updateUserProfile({ photoURL: null });
      setPhotoURL(null);
      toast.success("Profile photo removed successfully");
      setImageDialogOpen(false);
    } catch (error) {
      console.error("Error deleting profile photo:", error);
      toast.error("Failed to remove profile photo. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  };

  const uploadImageToCloudinary = async (file) => {
    setUploadingImage(true);
    try {
      // Check file size - limit to 5MB
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Image size should be less than 5MB');
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        throw new Error('Only image files are allowed');
      }

      const data = new FormData();
      data.append('file', file);
      data.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
      data.append('folder', 'zentor/profile-photos'); // Specify the folder without leading slash

      // Add transformation parameters for better profile image handling
      data.append('quality', 'auto');
      data.append('fetch_format', 'auto');

      const res = await fetch(CLOUDINARY_API, {
        method: 'POST',
        body: data,
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const result = await res.json();
      console.log('Cloudinary upload result:', result);

      if (result.secure_url) {
        setPhotoURL(result.secure_url);
        return result.secure_url;
      } else {
        throw new Error(result.error?.message || 'Cloudinary upload failed');
      }
    } catch (error) {
      console.error('Error uploading image:', error); toast.error(`Failed to upload profile image: ${error.message}`);
      return null;
    } finally {
      setUploadingImage(false);
    }
  }; const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {      // Handle empty display name
      if (!displayName.trim()) {
        toast.error("Display name cannot be empty");
        setSaving(false);
        return;
      }

      // Make sure we have a user type selected
      if (!userType) {
        toast.error("Please select a user type (Student, Professional, or Freelancer)");
        setSaving(false);
        return;
      }

      // We no longer need to handle image upload here as it's done automatically on file selection

      // Prepare profile data regardless of user type to allow switching between types
      const profileData = {
        displayName: displayName,
        photoURL: photoURL,
        bio: bio,
        skills: skills,
        specialization: specialization,
        industry: 'tech',
        userType: userType,
        college: college,
        degree: degree,
        field: field,
        gradYear: gradYear,
        currentYear: currentYear,
        company: company,
        position: position,
        yearsOfExperience: yearsOfExperience,
        isFresher: isFresher,
        expertise: expertise,
        profileCompleted: true
      };      // Use the updateUserProfile function from AuthContext
      await updateUserProfile(profileData);

      toast.success("Profile updated successfully");
      setProfileImage(null); // Clear the file input

      // No need to reload as the AuthContext will update the user state
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };
  const handleReauthenticate = async () => {
    setReauthError('');
    setReauthLoading(true);
    try {
      const credential = EmailAuthProvider.credential(
        auth.currentUser.email,
        reauthPassword
      );
      await reauthenticateWithCredential(auth.currentUser, credential);
      setShowReauthDialog(false);
      setReauthPassword('');
      setReauthError('');
      // After successful reauth, try password update again
      await handlePasswordUpdateSubmit();
    } catch (error) {
      setReauthError('Incorrect password. Please try again.');
    } finally {
      setReauthLoading(false);
    }
  };

  // Refactor password update logic to allow retry after reauth
  const handlePasswordUpdateSubmit = async () => {
    setPasswordError('');
    setPasswordSuccess('');
    setChangingPassword(true);
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      setChangingPassword(false);
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters long");
      setChangingPassword(false);
      return;
    }
    try {
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, newPassword);
        toast.success("Password updated successfully");
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => {
          setPasswordDialogOpen(false);
        }, 2000);
      } else {
        throw new Error("You need to be logged in to change your password");
      }
    } catch (error) {
      if (error.code === 'auth/requires-recent-login') {
        setShowReauthDialog(true);
      } else {
        toast.error("Failed to update password. Please try again.");
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    await handlePasswordUpdateSubmit();
  };

  // Handle account deletion
  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    setDeletionError('');

    try {
      if (!auth.currentUser) {
        throw new Error("You must be logged in to delete your account");
      }

      // Reauthenticate the user first (required for sensitive operations)
      const credential = EmailAuthProvider.credential(
        auth.currentUser.email,
        deletionPassword
      );

      await reauthenticateWithCredential(auth.currentUser, credential);

      // First delete the user document from Firestore
      await deleteDoc(doc(db, "users", auth.currentUser.uid));

      // Then delete the Firebase Auth account
      await deleteUser(auth.currentUser);

      // Close dialogs and redirect to home page
      setDeletionDialogOpen(false);
      setConfirmationDialogOpen(false);

      // The auth state change listener in AuthContext will handle redirecting to home
      // and cleaning up the local user state and cookie
    } catch (error) {
      console.error("Error deleting account:", error);
      let errorMessage = "Failed to delete account. Please try again.";

      if (error.code === 'auth/wrong-password') {
        errorMessage = "Incorrect password. Please try again.";
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = "Too many unsuccessful attempts. Please try again later.";
      } else if (error.code === 'auth/requires-recent-login') {
        errorMessage = "For security, please sign out and sign in again before deleting your account.";
      }

      toast.error(errorMessage);
    } finally {
      setDeletingAccount(false);
    }
  };

  // Generate avatar from name if no photo URL
  const generateAvatarUrl = (name) => {
    if (!name) return '';
    const encodedName = encodeURIComponent(name);
    return `https://ui-avatars.com/api/?name=${encodedName}&background=random&color=fff&size=200`;
  };

  // Get user initials for avatar fallback
  const getInitials = () => {
    if (!user?.displayName) return 'U';
    return user.displayName
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };      // Get technology specializations for the dropdown
  const techIndustry = industries.find(industry => industry.id === 'tech');
  const techSpecializations = techIndustry ? techIndustry.subIndustries : [];

  // For debugging only
  const logUserData = () => {
    console.log("Current form state:", {
      userType,
      displayName,
      bio,
      skills,
      specialization,
      college,
      degree,
      field,
      company,
      position,
      yearsOfExperience,
      expertise
    });
  };  // Show loading screen while user data is being fetched
  if (loading || profileLoading) {
    return <LoadingScreen message="Loading your profile details..." />;
  }

  // Redirect if no user is logged in
  if (!loading && !user) {
    router.push('/auth/signin');
    return <LoadingScreen message="Please sign in to view your profile..." />;
  }

  return (
    <div className="container max-w-6xl mt-7 w-full px-10 mx-auto py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Your Profile</h1>
          <p className="text-muted-foreground mt-1">Manage your personal information and account settings</p>
        </div>
      </div>

      {/* Profile Photo Management Dialog */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Manage Profile Photo</DialogTitle>
            <DialogDescription>
              Update your profile picture.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center mx-auto justify-center p-4">

            <div className="mb-6 p-1 rounded-full bg-muted relative">
              {uploadingImage && (
                <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center rounded-full z-10">
                  <Loader2 className="h-8 w-8 text-white animate-spin" />
                </div>
              )}
              <ProfileImage
                user={{
                  displayName,
                  photoURL,
                  email,
                  phoneNumber,
                  uid: user?.uid
                }}
                size="2xl"
              />
            </div>


            <div className="w-full justify-center flex gap-4">
              <Button
                variant="outline"
                onClick={() => document.getElementById('profileImage').click()}
                className="flex items-center justify-center gap-2"
                disabled={uploadingImage}
              >
                <Upload className="h-4 w-4" />
                Change Photo
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="mb-8 w-full sm:w-auto bg-background border border-border/40 p-1 rounded-lg">
          <TabsTrigger value="profile" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Profile Info</TabsTrigger>
          <TabsTrigger value="settings" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          {/* Profile Overview Card */}            <Card className="overflow-hidden border-none shadow-md">
            <div className="relative -mt-7 h-32 bg-gradient-to-r from-primary/90 to-secondary">
              <div className="absolute -bottom-16 left-8">
                <div
                  className="ring-5 rounded-full ring-background cursor-pointer group relative"
                  onClick={() => setImageDialogOpen(true)}
                >
                  <ProfileImage
                    user={{
                      displayName,
                      photoURL,
                      email,
                      phoneNumber,
                      uid: user?.uid
                    }}
                    size="2xl"
                    className="transition-opacity group-hover:opacity-80"
                  />

                  <div className="absolute inset-0 bg-black/70 bg-opacity-50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                    <Upload className="h-8 w-8 text-white" />
                    <span className="text-white text-xs mt-1 font-medium">Manage Photo</span>
                  </div>
                  {uploadingImage && (
                    <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center rounded-full">
                      <Loader2 className="h-8 w-8 text-white animate-spin" />
                      <span className="text-white text-xs mt-2">Uploading...</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Hidden file input for profile image upload */}
              <input
                type="file"
                id="profileImage"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            <CardHeader className="pt-20 pb-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                  <CardTitle className="text-2xl">{displayName || 'User'}</CardTitle>
                  <CardDescription className="flex flex-col sm:flex-row gap-1 sm:gap-4">
                    <span>{email}</span>
                    {phoneNumber && (
                      <>
                        <span className="hidden sm:inline">•</span>
                        <span>{phoneNumber}</span>
                      </>
                    )}
                  </CardDescription>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {userType && (
                      <Badge variant="outline" className="border-primary/20 bg-primary/10 text-primary">
                        {userType.charAt(0).toUpperCase() + userType.slice(1)}
                      </Badge>
                    )}
                    {specialization && (
                      <Badge variant="outline" className="border-primary/20 bg-primary/10 text-primary">
                        {specialization}
                      </Badge>
                    )}
                    {skills && skills.split(',').length > 3 && (
                      <Badge variant="outline" className="border-muted/20 bg-muted/10">
                        +{skills.split(',').length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="mt-4 sm:mt-0 text-sm text-muted-foreground">
                  Joined: {joinedDate || 'Recent'}
                </div>
              </div>
              {bio && (
                <div className="mt-4 pt-4 border-t border-border/40">
                  <p className="text-sm text-muted-foreground">
                    {bio.length > 200 ? bio.substring(0, 200) + '...' : bio}
                  </p>
                </div>
              )}
              {(company || college) && (
                <div className="mt-4 text-sm">
                  {userType === 'student' && college && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <GraduationCap className="h-4 w-4" />
                      <span>{college}</span>
                      {degree && <span>• {degree}</span>}
                    </div>
                  )}
                  {userType === 'professional' && company && !isFresher && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Briefcase className="h-4 w-4" />
                      <span>{company}</span>
                      {position && <span>• {position}</span>}
                    </div>
                  )}
                  {userType === 'professional' && isFresher && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <UserRound className="h-4 w-4" />
                      <span>Fresher</span>
                    </div>
                  )}
                  {userType === 'freelancer' && expertise && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Code className="h-4 w-4" />
                      <span>{expertise}</span>
                    </div>
                  )}
                </div>
              )}
            </CardHeader>
          </Card>

          {/* Edit Profile Form Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 border shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl flex items-center gap-2">
                  {userType === 'student' && <GraduationCap className="h-5 w-5" />}
                  {userType === 'professional' && <Briefcase className="h-5 w-5" />}
                  {userType === 'freelancer' && <Code className="h-5 w-5" />}
                  {userType ? `Edit ${userType.charAt(0).toUpperCase() + userType.slice(1)} Profile` : 'Edit Profile'}
                </CardTitle>
                <CardDescription>Update your profile information</CardDescription>
              </CardHeader>
              <CardContent>

                <form onSubmit={handleProfileUpdate} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="displayName" className="text-sm font-medium">Display Name</Label>
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your name"
                      className="focus-visible:ring-primary"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                    <div className="relative">
                      <Input
                        id="email"
                        value={email}
                        disabled
                        className="pr-10 bg-gray-100 dark:bg-gray-800"
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">Email address cannot be changed</p>
                  </div>


                  <div className="space-y-2">
                    <Label htmlFor="userType" className="text-sm font-medium">User Type</Label>
                    <Select
                      value={userType}
                      onValueChange={handleUserTypeChange}
                    >
                      <SelectTrigger id="userType" className="w-full">
                        <SelectValue placeholder="Select your role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Student</SelectItem>
                        <SelectItem value="professional">Professional</SelectItem>
                        <SelectItem value="freelancer">Freelancer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator className="my-6" />

                  {/* Tech Specialization - common to all user types */}
                  <div className="space-y-2">
                    <Label htmlFor="specialization" className="text-sm font-medium">Technology Specialization</Label>
                    <select
                      id="specialization"
                      name="specialization"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm"
                    >
                      <option value="">Select Technology Specialization</option>
                      {techSpecializations.map((spec, index) => (
                        <option key={index} value={spec}>{spec}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="skills" className="text-sm font-medium">Skills</Label>
                    <Input
                      id="skills"
                      name="skills"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      placeholder="e.g., Python, JavaScript, Project Management"
                      className="focus-visible:ring-primary"
                    />
                    <p className="text-xs text-muted-foreground">Separate multiple skills with commas</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio" className="text-sm font-medium">Professional Bio</Label>
                    <Textarea
                      id="bio"
                      name="bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell us about your background, interests, and career goals..."
                      rows={4}
                      className="focus-visible:ring-primary"
                    />
                  </div>

                  {/* Student-specific fields */}
                  {userType === 'student' && (
                    <div className="space-y-6 border-t pt-6">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="h-5 w-5 text-primary" />
                        <h3 className="font-medium">Student Information</h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="college">College/University</Label>
                          <Input
                            id="college"
                            name="college"
                            value={college}
                            onChange={(e) => setCollege(e.target.value)}
                            placeholder="Enter your college or university"
                            className="focus-visible:ring-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="degree">Degree</Label>
                          <Input
                            id="degree"
                            name="degree"
                            value={degree}
                            onChange={(e) => setDegree(e.target.value)}
                            placeholder="e.g., Bachelor's, Master's, Ph.D."
                            className="focus-visible:ring-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="field">Field of Study</Label>
                          <Input
                            id="field"
                            name="field"
                            value={field}
                            onChange={(e) => setField(e.target.value)}
                            placeholder="e.g., Computer Science, Engineering"
                            className="focus-visible:ring-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="gradYear">Expected Graduation Year</Label>
                          <Input
                            id="gradYear"
                            name="gradYear"
                            value={gradYear}
                            onChange={(e) => setGradYear(e.target.value)}
                            placeholder="e.g., 2026"
                            type="number"
                            min="2023"
                            max="2030"
                            className="focus-visible:ring-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="currentYear">Current Year</Label>
                          <select
                            id="currentYear"
                            name="currentYear"
                            value={currentYear}
                            onChange={(e) => setCurrentYear(e.target.value)}
                            className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm"
                          >
                            <option value="">Select Year</option>
                            <option value="1">1st Year</option>
                            <option value="2">2nd Year</option>
                            <option value="3">3rd Year</option>
                            <option value="4">4th Year</option>
                            <option value="5">5th Year</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Professional-specific fields */}
                  {userType === 'professional' && (
                    <div className="space-y-6 border-t pt-6">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-primary" />
                        <h3 className="font-medium">Professional Information</h3>
                      </div>

                      <div className="mb-4">
                        <div className="flex items-center mb-2">
                          <input
                            type="checkbox"
                            id="prof-fresher"
                            name="isFresher"
                            className="h-5 w-5 rounded border-gray-300 mr-2"
                            checked={isFresher}
                            onChange={(e) => setIsFresher(e.target.checked)}
                          />
                          <Label htmlFor="prof-fresher" className="text-base font-medium">I'm a fresher (no work experience yet)</Label>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="company">Current Company</Label>
                          <Input
                            id="company"
                            name="company"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder={isFresher ? "Not applicable for freshers" : "Enter your current company"}
                            disabled={isFresher}
                            className="focus-visible:ring-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="position">Current Position</Label>
                          <Input
                            id="position"
                            name="position"
                            value={position}
                            onChange={(e) => setPosition(e.target.value)}
                            placeholder={isFresher ? "Not applicable for freshers" : "e.g., Software Engineer, Project Manager"}
                            disabled={isFresher}
                            className="focus-visible:ring-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="yearsOfExperience">Years of Experience</Label>
                          <Input
                            id="yearsOfExperience"
                            name="yearsOfExperience"
                            value={isFresher ? '0' : yearsOfExperience}
                            onChange={(e) => setYearsOfExperience(e.target.value)}
                            placeholder="e.g., 3"
                            type="number"
                            min="0"
                            disabled={isFresher}
                            className="focus-visible:ring-primary"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Freelancer-specific fields */}
                  {userType === 'freelancer' && (
                    <div className="space-y-6 border-t pt-6">
                      <div className="flex items-center gap-2">
                        <Code className="h-5 w-5 text-primary" />
                        <h3 className="font-medium">Freelancer Information</h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="expertise">Area of Expertise</Label>
                          <Input
                            id="expertise"
                            name="expertise"
                            value={expertise}
                            onChange={(e) => setExpertise(e.target.value)}
                            placeholder="e.g., Web Development, Graphic Design, Content Writing"
                            className="focus-visible:ring-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="yearsOfExperience">Years of Experience</Label>
                          <Input
                            id="yearsOfExperience"
                            name="yearsOfExperience"
                            value={yearsOfExperience}
                            onChange={(e) => setYearsOfExperience(e.target.value)}
                            placeholder="e.g., 3"
                            type="number"
                            min="0"
                            className="focus-visible:ring-primary"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="pt-4 flex flex-col sm:flex-row gap-2">
                    <Button
                      type="submit"
                      className="w-full md:w-auto"
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card className="border shadow-sm h-fit">
              <CardHeader>
                <CardTitle className="text-xl">Account Status</CardTitle>
                <CardDescription>Information about your account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Account Type</span>
                  <span className="font-medium">Standard</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">User Type</span>
                  <span className="font-medium capitalize">{userType || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Joined</span>
                  <span className="font-medium">{joinedDate || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Auth Provider</span>
                  <span className="font-medium">
                    {authProvider
                      ? (authProvider === 'email' || authProvider === 'password' ? 'Email'
                        : authProvider === 'google' || authProvider === 'google.com' ? 'Google'
                        : authProvider.charAt(0).toUpperCase() + authProvider.slice(1))
                      : '—'}
                  </span>
                </div>

                {specialization && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Specialization</span>
                    <span className="font-medium">{specialization}</span>
                  </div>
                )}

                {yearsOfExperience && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Experience</span>
                    <span className="font-medium">{yearsOfExperience} {parseInt(yearsOfExperience) === 1 ? 'year' : 'years'}</span>
                  </div>
                )}

                <Separator className="my-4" />

                <div className="rounded-lg bg-muted/50 p-4">
                  <h4 className="font-medium flex items-center gap-2 mb-2">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                    Password &amp; Security
                  </h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Keep your account secure by regularly updating your password.
                  </p>
                  <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="w-full">
                        Change Password
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>                        <DialogTitle>Change Password</DialogTitle>
                        <DialogDescription>
                          <p className="text-sm text-muted-foreground mb-4">
                            Your password must be at least 6 characters long and should not be easily guessable.
                          </p>
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handlePasswordUpdate} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="newPassword" className="text-sm font-medium">New Password</Label>
                          <div className="relative">
                            <Input
                              id="newPassword"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Enter new password"
                              type={showNewPassword ? "text" : "password"}
                              className="focus-visible:ring-primary"
                              minLength={6}
                              required
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                              >
                                {showNewPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm Password</Label>
                          <div className="relative">
                            <Input
                              id="confirmPassword"
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              placeholder="Confirm new password"
                              type={showConfirmPassword ? "text" : "password"}
                              className="focus-visible:ring-primary"
                              minLength={6}
                              required
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              >
                                {showConfirmPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                        </div>

                        <DialogFooter className="mt-6">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPasswordDialogOpen(false)}
                            className="w-full sm:w-auto"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            className="w-full sm:w-auto"
                            disabled={changingPassword}
                          >
                            {changingPassword ? 'Changing Password...' : 'Change Password'}
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        {/* <TabsContent value="settings" className="space-y-6"> */}
        <TabsContent value="settings" className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Account Settings Card */}
            <Card className="border -gap-8 shadow-md bg-background/80">
              <CardHeader className="pb-2 border-b border-border/30">
                <div className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="text-lg">Account Settings</CardTitle>
                    <CardDescription className="text-xs">Manage your account</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="">
                <div className="flex flex-col">
                  <div className="rounded-lg bg-muted/40 p-4 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-destructive" />
                      <div>
                        <h4 className="font-semibold text-destructive">Delete Your Account</h4>
                        <p className="text-xs text-muted-foreground">
                          Delete your account and all associated data permanently. This action cannot be undone.
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="destructive"
                      className="w-full md:w-auto mt-2"
                      onClick={() => setConfirmationDialogOpen(true)}
                    >
                      Delete Account
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account Info Card */}
            <Card className="border -gap-8  shadow-md bg-background/80">
              <CardHeader className="pb-2 border-b border-border/30">
                <div className="flex items-center gap-2">
                  <UserRound className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="text-lg">Account Information</CardTitle>
                    <CardDescription className="text-xs">Your account details</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="">
                <div className="flex flex-col gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email</span>
                    <span className="font-medium">{email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">User Type</span>
                    <span className="font-medium capitalize">{userType || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Joined</span>
                    <span className="font-medium">{joinedDate || '—'}</span>
                  </div>
                  {specialization && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Specialization</span>
                      <span className="font-medium">{specialization}</span>
                    </div>
                  )}
                  {yearsOfExperience && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Experience</span>
                      <span className="font-medium">{yearsOfExperience} {parseInt(yearsOfExperience) === 1 ? 'year' : 'years'}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Confirmation Dialog */}
          <Dialog open={confirmationDialogOpen} onOpenChange={setConfirmationDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-destructive">Are you sure?</DialogTitle>
                <DialogDescription>
                  This action cannot be undone. This will permanently delete your account and remove all your data from our servers.
                </DialogDescription>
              </DialogHeader>
              <div className="flex items-center gap-2 bg-destructive/10 rounded p-3 my-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                <p className="text-sm text-destructive font-medium">All your profile data will be permanently deleted</p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setConfirmationDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={() => {
                  setConfirmationDialogOpen(false);
                  setDeletionDialogOpen(true);
                }}>
                  Yes, delete my account
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Password Confirmation Dialog */}
          <Dialog open={deletionDialogOpen} onOpenChange={setDeletionDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm with your password</DialogTitle>
                <DialogDescription>
                  For security, please enter your current password to delete your account
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="current-password"
                      type={showCurrentPassword ? "text" : "password"}
                      value={deletionPassword}
                      onChange={(e) => setDeletionPassword(e.target.value)}
                      disabled={deletingAccount}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-2 top-2.5 text-muted-foreground"
                      tabIndex={-1}
                    >
                      {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>
              <DialogFooter className="mt-4">
                <Button variant="outline" onClick={() => setDeletionDialogOpen(false)} disabled={deletingAccount}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDeleteAccount}
                  disabled={!deletionPassword || deletingAccount}
                >
                  {deletingAccount ? "Deleting..." : "Confirm Deletion"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>

      {/* Hidden file input for profile image upload */}
      <input
        type="file"
        id="profileImage"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden" />

      {/* Password re-authentication dialog for password change */}
      <Dialog open={showReauthDialog} onOpenChange={setShowReauthDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Re-authenticate to Change Password</DialogTitle>
            <DialogDescription>
              For security, please enter your current password to continue.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reauth-password">Current Password</Label>
              <Input
                id="reauth-password"
                type={showCurrentPassword ? "text" : "password"}
                value={reauthPassword}
                onChange={e => setReauthPassword(e.target.value)}
                disabled={reauthLoading}
              />
            </div>
            {reauthError && <p className="text-sm text-destructive">{reauthError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReauthDialog(false)} disabled={reauthLoading}>
              Cancel
            </Button>
            <Button onClick={handleReauthenticate} disabled={!reauthPassword || reauthLoading}>
              {reauthLoading ? 'Verifying...' : 'Continue'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}