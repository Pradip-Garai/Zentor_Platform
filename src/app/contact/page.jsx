import React from 'react';
import ContactForm from '@/components/ContactForm';

// hello i am under the water

const Contact = () => {
  return (
    <div className="mx-auto px-5 max-w-5xl bg-background dark:bg-zinc-900/50 backdrop-blur-sm rounded-lg shadow-lg mt-10 mb-20 py-10">
      <div className=''>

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