'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2, Mail, Check, ArrowLeft } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function ResetPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [animateSuccess, setAnimateSuccess] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const { resetPassword } = useAuth();

  // Email validation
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
  
  // Clear error on typing
  useEffect(() => {
    if (email) setEmailError('');
  }, [email]);
  
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setIsSuccess(false);
    
    if (!validateEmail(email)) {
      return;
    }
    
    setLoading(true);

    try {
      await resetPassword(email);
      
      // Success animation and state
      setAnimateSuccess(true);
      setTimeout(() => {
        setIsSuccess(true);
      }, 500);
    } catch (error) {
      console.error('Error resetting password:', error);
      
      if (error.code === 'auth/user-not-found') {
        setError('No account found with this email.');
      } else if (error.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
        setEmailError('Invalid email format');
      } else if (error.code === 'auth/too-many-requests') {
        setError('Too many requests. Please try again later.');
      } else {
        setError('Failed to send password reset email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="flex min-h-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8">
      {isSuccess ? (
        <Card className="max-w-md mx-auto border-border/40 bg-background/80 backdrop-blur-lg shadow-xl">
          <CardHeader className="space-y-1">
            <div className="mx-auto h-12 w-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
              <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-2xl font-bold text-center">Check your email</CardTitle>
            <CardDescription className="text-center">
              We've sent a password reset link to <span className="font-medium">{email}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-muted-foreground">
              Click the link in the email to reset your password. The link will expire in 1 hour.
              If you don't see it, please check your spam folder.
            </p>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => {
                setEmail('');
                setIsSuccess(false);
                setAnimateSuccess(false);
              }}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to reset password
            </Button>
            <div className="text-center text-sm">
              <Link href="/auth/signin" className="text-primary font-medium hover:underline">
                Return to sign in
              </Link>
            </div>
          </CardFooter>
        </Card>
      ) : (
        <div className={`transition-all duration-500 ${animateSuccess ? 'scale-105 opacity-0' : 'scale-100 opacity-100'}`}>
          <Card className="max-w-md mx-auto border-border/40 bg-background/80 backdrop-blur-lg shadow-xl">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold text-center">Reset password</CardTitle>
              <CardDescription className="text-center text-muted-foreground">
                Enter your email address and we'll send you a link to reset your password
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-4 pt-4">
              {error && (
                <Alert variant="destructive" className="bg-destructive/10 text-destructive border border-destructive/20">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              <form className="space-y-4" onSubmit={handleResetPassword}>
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

                <Button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 mt-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending reset link...</span>
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4" />
                      <span>Send reset link</span>
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
            
            <CardFooter className="flex flex-col space-y-4 pt-0">
              <div className="text-center text-sm">
                Remember your password?{' '}
                <Link href="/auth/signin" className="text-primary font-medium hover:underline">
                  Sign in
                </Link>
              </div>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}
