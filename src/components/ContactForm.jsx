"use client"; // This marks it as a Client Component

import React, { useState } from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ContactForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [formStatus, setFormStatus] = useState({ type: '', message: '' });
  const [formErrors, setFormErrors] = useState({});

  const validateForm = (formData) => {
    const errors = {};
    if (!formData.firstname.trim()) errors.firstname = "First name is required";
    if (!formData.lastname.trim()) errors.lastname = "Last name is required";
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Please enter a valid email";
    }
    
    if (!formData.message.trim()) errors.message = "Message is required";
    if (!formData.subject.trim()) errors.subject = "Subject is required";
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setFormStatus({ type: '', message: '' });
    
    const formData = {
      firstname: e.target.firstname.value,
      lastname: e.target.lastname.value,
      email: e.target.email.value,
      subject: e.target.subject.value,
      message: e.target.message.value,
      agreeToTerms: e.target.agreeToTerms.checked
    };
    
    const validationErrors = validateForm(formData);
    
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      setIsLoading(false);
      return;
    }
    
    setFormErrors({});
    
    try {
      // Here you would typically send the data to your backend
      console.log("Form submitted", formData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setFormStatus({
        type: 'success',
        message: 'Thank you for contacting us! We will get back to you soon.'
      });
      
      // Reset the form
      e.target.reset();
    } catch (error) {
      console.error('Form submission error:', error);
      setFormStatus({
        type: 'error',
        message: 'Something went wrong. Please try again later.'
      });
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <form className="w-full max-w-3xl mx-auto px-4 sm:px-6 my-8" onSubmit={handleSubmit}>
      {formStatus.message && (
        <div 
          className={`mb-6 p-4 rounded-md text-sm sm:text-base ${
            formStatus.type === 'success' 
              ? 'bg-green-50 text-green-700 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800' 
              : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800'
          }`}
        >
          {formStatus.message}
        </div>
      )}
      
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <LabelInputContainer>
          <Label htmlFor="firstname" className="text-sm text-muted-foreground mb-1.5">First name</Label>
          <Input 
            id="firstname" 
            placeholder="First name" 
            type="text"
            className={formErrors.firstname ? "border-red-500" : ""} 
          />
          {formErrors.firstname && (
            <span className="text-red-500 text-xs sm:text-sm mt-1">{formErrors.firstname}</span>
          )}
        </LabelInputContainer>
        <LabelInputContainer>
          <Label htmlFor="lastname" className="text-sm text-muted-foreground mb-1.5">Last name</Label>
          <Input 
            id="lastname" 
            placeholder="Last name" 
            type="text" 
            className={formErrors.lastname ? "border-red-500" : ""}
          />
          {formErrors.lastname && (
            <span className="text-red-500 text-xs sm:text-sm mt-1">{formErrors.lastname}</span>
          )}
        </LabelInputContainer>
      </div>
      
      <LabelInputContainer className="mb-6">
        <Label htmlFor="email" className="text-sm text-muted-foreground mb-1.5">Email Address</Label>
        <Input 
          id="email" 
          placeholder="Email Address" 
          type="email" 
          className={formErrors.email ? "border-red-500" : ""}
        />
        {formErrors.email && (
          <span className="text-red-500 text-xs sm:text-sm mt-1">{formErrors.email}</span>
        )}
      </LabelInputContainer>      
      <LabelInputContainer className="mb-6">
        <Label htmlFor="subject" className="text-sm text-muted-foreground mb-1.5">Subject</Label>
        <div className="group/input rounded-lg p-[2px] transition duration-300 hover:bg-[radial-gradient(100px_circle_at_var(--x)_var(--y),#3b82f6,transparent_80%)]" 
             onMouseMove={(e) => {
               const rect = e.currentTarget.getBoundingClientRect();
               e.currentTarget.style.setProperty('--x', `${e.clientX - rect.left}px`);
               e.currentTarget.style.setProperty('--y', `${e.clientY - rect.top}px`);
             }}
        >
          <select 
            id="subject" 
            className={cn(
              "shadow-input dark:placeholder-text-neutral-600 flex h-10 w-full rounded-md border-none bg-gray-50 px-3 py-2 text-sm text-black transition duration-400 group-hover/input:shadow-none file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-neutral-400 focus-visible:ring-[2px] focus-visible:ring-neutral-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-800 dark:text-white dark:shadow-[0px_0px_1px_1px_#404040] dark:focus-visible:ring-neutral-600",
              formErrors.subject ? "border-red-500" : ""
            )}
          >
            <option value="">Select a reason for contact</option>
            <option value="general">General Inquiry</option>
            <option value="support">Technical Support</option>
            <option value="feedback">Feedback</option>
            <option value="partnership">Partnership Opportunity</option>
            <option value="other">Other</option>
          </select>
        </div>
        {formErrors.subject && (
          <span className="text-red-500 text-xs sm:text-sm mt-1">{formErrors.subject}</span>
        )}
      </LabelInputContainer>
      
      <LabelInputContainer className="mb-6">
        <Label htmlFor="message" className="text-sm text-muted-foreground mb-1.5">Message</Label>
        <div className="group/input rounded-lg p-[2px] transition duration-300 hover:bg-[radial-gradient(100px_circle_at_var(--x)_var(--y),#3b82f6,transparent_80%)]" 
             onMouseMove={(e) => {
               const rect = e.currentTarget.getBoundingClientRect();
               e.currentTarget.style.setProperty('--x', `${e.clientX - rect.left}px`);
               e.currentTarget.style.setProperty('--y', `${e.clientY - rect.top}px`);
             }}
        >
          <textarea
            id="message"
            rows={5}
            placeholder="How can we help you?"
            className={cn(
              "shadow-input dark:placeholder-text-neutral-600 flex w-full rounded-md border-none bg-gray-50 px-3 py-2 text-sm text-black transition duration-400 group-hover/input:shadow-none file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-neutral-400 focus-visible:ring-[2px] focus-visible:ring-neutral-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-800 dark:text-white dark:shadow-[0px_0px_1px_1px_#404040] dark:focus-visible:ring-neutral-600",
              formErrors.message ? "border-red-500" : ""
            )}
          />
        </div>
        {formErrors.message && (
          <span className="text-red-500 text-xs sm:text-sm mt-1">{formErrors.message}</span>
        )}
      </LabelInputContainer>
      
      <div className="mb-6 flex items-center">
        <input
          type="checkbox"
          id="agreeToTerms"
          className="mr-2 h-4 w-4 rounded border-gray-300 focus:ring-primary"
          required
        />
        <Label htmlFor="agreeToTerms" className="text-xs sm:text-sm text-muted-foreground">
          I agree to the <a href="/terms" className="text-primary hover:underline">Terms of Service</a> and <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a>
        </Label>
      </div>
      
      <button
        className={cn(
          "group/btn relative block h-11 sm:h-12 w-full rounded-md bg-gradient-to-br from-black to-neutral-600 font-medium text-white shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:bg-zinc-800 dark:from-zinc-900 dark:to-zinc-900 dark:shadow-[0px_1px_0px_0px_#27272a_inset,0px_-1px_0px_0px_#27272a_inset] hover:scale-[1.01] transition-transform duration-300",
          isLoading && "opacity-70 cursor-not-allowed"
        )}
        type="submit"
        disabled={isLoading}
      >
        <span className="text-sm sm:text-base">{isLoading ? 'Submitting...' : 'Send Message'} {!isLoading && '→'}</span>
        <BottomGradient />
      </button>

      <div className="my-8 h-[1px] w-full bg-gradient-to-r from-transparent via-neutral-300 to-transparent dark:via-neutral-700" />
    </form>
  );
};

// Helper components
const BottomGradient = () => {
  return (
    <>
      <span className="absolute inset-x-0 -bottom-px block h-px w-full bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 transition duration-500 group-hover/btn:opacity-100" />
      <span className="absolute inset-x-10 -bottom-px mx-auto block h-px w-1/2 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 blur-sm transition duration-500 group-hover/btn:opacity-100" />
    </>
  );
};

const LabelInputContainer = ({
  children,
  className
}) => {
  return (
    <div className={cn("flex w-full flex-col space-y-1.5", className)}>
      {children}
    </div>
  );
};

export default ContactForm;
