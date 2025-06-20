'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Eye, EyeOff, UserPlus, Loader2, Check } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LoadingScreen } from '@/components/ui/loading-screen';

export default function SignUp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [animateSuccess, setAnimateSuccess] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  
  const { signup, signInWithGoogle, checkProfileCompletion } = useAuth();
  const router = useRouter();
  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');

    // Validate all form inputs
    const isNameValid = validateName(displayName);
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);
    const isConfirmPasswordValid = validateConfirmPassword(confirmPassword);
    
    if (!isNameValid || !isEmailValid || !isPasswordValid || !isConfirmPasswordValid) {
      return;
    }

    setLoading(true);
    
    try {
      const userCredential = await signup(email, password, displayName);
      
      // Show success animation
      setAnimateSuccess(true);
      
      // Short delay for better UX
      setTimeout(() => {
        // After signup, redirect directly to onboarding
        router.push('/onboarding');
      }, 500);
    } catch (error) {
      console.error('Error signing up:', error);
      
      // Provide more specific error messages
      if (error.code === 'auth/email-already-in-use') {
        setError('Email is already in use. Try signing in instead.');
        setEmailError('Email is already in use');
      } else if (error.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
        setEmailError('Invalid email format');
      } else if (error.code === 'auth/weak-password') {
        setError('Password is too weak. Please use a stronger password.');
        setPasswordError('Password is too weak');
      } else {
        setError('Failed to create an account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError('');
    setNameError('');
    setEmailError('');
    setPasswordError('');
    setConfirmPasswordError('');
    setLoading(true);
    
    try {
      const userCredential = await signInWithGoogle();
      
      // Show success animation
      setAnimateSuccess(true);
      
      // Check if user has completed profile
      const profileComplete = await checkProfileCompletion(userCredential.user.uid);
      
      // Short delay for better UX
      setTimeout(() => {
        // Redirect based on profile completion status
        if (profileComplete) {
          router.push('/resource-arena');
        } else {
          router.push('/onboarding');
        }
      }, 500);
    } catch (error) {
      console.error('Error signing up with Google:', error);
      
      if (error.code === 'auth/popup-closed-by-user') {
        setError('Google sign-up was cancelled. Please try again.');
      } else if (error.code === 'auth/popup-blocked') {
        setError('Google sign-up popup was blocked. Please allow popups and try again.');
      } else if (error.code === 'auth/account-exists-with-different-credential') {
        setError('An account already exists with the same email address. Try signing in with a different method.');
      } else {
        setError('Failed to sign up with Google. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Password strength checker
  useEffect(() => {
    if (!password) {
      setPasswordStrength(0);
      return;
    }

    let strength = 0;
    
    // Length check
    if (password.length >= 8) strength += 1;
    
    // Contains uppercase
    if (/[A-Z]/.test(password)) strength += 1;
    
    // Contains number
    if (/[0-9]/.test(password)) strength += 1;
    
    // Contains special character
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;

    setPasswordStrength(strength);
  }, [password]);
  
  // Form validation
  const validateName = (name) => {
    if (!name.trim()) {
      setNameError('Name is required');
      return false;
    } else if (name.trim().length < 2) {
      setNameError('Name must be at least 2 characters');
      return false;
    }
    setNameError('');
    return true;
  };

  const validateEmail = (email) => {
    if (!email) {
      setEmailError('Email is required');
      return false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Please enter a valid email address');
      return false;
    }
    setEmailError('');
    return true;
  };

  const validatePassword = (password) => {
    if (!password) {
      setPasswordError('Password is required');
      return false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return false;
    }
    setPasswordError('');
    return true;
  };

  const validateConfirmPassword = (confirmPassword) => {
    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your password');
      return false;
    } else if (confirmPassword !== password) {
      setConfirmPasswordError('Passwords do not match');
      return false;
    }
    setConfirmPasswordError('');
    return true;
  };
  
  // Clear field-specific errors when typing
  useEffect(() => {
    if (displayName) setNameError('');
  }, [displayName]);
  
  useEffect(() => {
    if (email) setEmailError('');
  }, [email]);
  
  useEffect(() => {
    if (password) setPasswordError('');
  }, [password]);
  
  useEffect(() => {
    if (confirmPassword) setConfirmPasswordError('');
  }, [confirmPassword]);
  return (
    <div className="flex min-h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8">
      <div className={`transition-all duration-500 ${animateSuccess ? 'scale-105 opacity-0' : 'scale-100 opacity-100'}`}>
        
        <Card className="max-w-md mx-auto border-border/40 bg-background/80 backdrop-blur-lg shadow-xl">
          <CardHeader className="space-y-1 pb-3">
            <CardTitle className="text-2xl font-bold text-center">Create an account</CardTitle>
            <CardDescription className="text-center text-muted-foreground">
              Enter your information to create your Zentor account
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4 pt-4">
            {error && (
              <Alert variant="destructive" className="bg-destructive/10 text-destructive border border-destructive/20">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <form className="space-y-4" onSubmit={handleSignUp}>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  Full Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  onBlur={() => validateName(displayName)}
                  placeholder="Enter your full name"
                  className={`bg-background/50 focus-visible:ring-primary ${
                    nameError ? 'border-destructive' : ''
                  }`}
                />
                {nameError && (
                  <p className="text-sm text-destructive mt-1">{nameError}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email address
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => validateEmail(email)}
                  placeholder="name@example.com"
                  className={`bg-background/50 focus-visible:ring-primary ${
                    emailError ? 'border-destructive' : ''
                  }`}
                />
                {emailError && (
                  <p className="text-sm text-destructive mt-1">{emailError}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => validatePassword(password)}
                    placeholder="••••••••"
                    className={`bg-background/50 focus-visible:ring-primary pr-10 ${
                      passwordError ? 'border-destructive' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    tabIndex="-1"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {passwordError && (
                  <p className="text-sm text-destructive mt-1">{passwordError}</p>
                )}
                
                {/* Password strength indicator */}
                {password && (
                  <div className="mt-2">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-xs text-muted-foreground">Password strength:</p>
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${
                            passwordStrength === 0 ? 'bg-destructive/70' :
                            passwordStrength === 1 ? 'bg-orange-500' :
                            passwordStrength === 2 ? 'bg-yellow-500' :
                            passwordStrength === 3 ? 'bg-green-500/70' :
                            'bg-green-500'
                          }`}
                          style={{ width: `${Math.min(100, passwordStrength * 25)}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium">
                        {passwordStrength === 0 && 'Weak'}
                        {passwordStrength === 1 && 'Fair'}
                        {passwordStrength === 2 && 'Good'}
                        {passwordStrength >= 3 && 'Strong'}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Use at least 8 characters with uppercase, lowercase, numbers, and symbols for a secure password.
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm font-medium">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onBlur={() => validateConfirmPassword(confirmPassword)}
                    placeholder="••••••••"
                    className={`bg-background/50 focus-visible:ring-primary pr-10 ${
                      confirmPasswordError ? 'border-destructive' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    tabIndex="-1"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {confirmPasswordError && (
                  <p className="text-sm text-destructive mt-1">{confirmPasswordError}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full flex items-center justify-center gap-2 mt-2 transition-all"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>Create account</span>
                  </>
                )}
              </Button>
            </form>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>

            <Button 
              type="button" 
              variant="outline" 
              className="w-full flex items-center gap-2 border border-input hover:bg-accent hover:text-accent-foreground"
              onClick={handleGoogleSignUp}
              disabled={loading}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              <span>Continue with Google</span>
            </Button>
          </CardContent>
          
          <CardFooter className="flex flex-col space-y-4 pt-0">
            <div className="text-center text-sm">
              Already have an account?{' '}
              <Link href="/auth/signin" className="text-primary font-medium hover:underline">
                Sign in
              </Link>
            </div>
            
            <p className="text-center text-xs text-muted-foreground px-6">
              By creating an account, you agree to Zentor's Terms of Service and Privacy Policy.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
