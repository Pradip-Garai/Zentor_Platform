import React from 'react';
import ContactForm from '@/components/ContactForm';


const Contact = () => {
  return (
    <div className="mx-auto px-3 h-screen w-full bg-black border-primary shadow-lg mt-15 py-10">
      <div className='max-w-3xl mx-auto px-4 sm:px-6 border-2 rounded-lg bg-black shadow-md p-8'>
      <h1 className="text-3xl font-bold mb-3 text-center">Contact Us</h1>
      <p className="text-center mb-8 text-gray-600 dark:text-gray-300">
        Fill out the form below and we'll get back to you as soon as possible.
      </p> 
      <ContactForm />
      </div>
    </div>
  );
};

export default Contact;