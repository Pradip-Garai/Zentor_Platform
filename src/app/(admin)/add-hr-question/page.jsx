'use client';

import React, { useState } from 'react';

const AddHrQuestionPage = () => {
  const [question, setQuestion] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!question.trim()) {
      setError('Question cannot be empty.');
      return;
    }

    try {
      const response = await fetch('/api/hr-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question, suggestion }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        setQuestion('');
        setSuggestion('');
      } else {
        setError(data.error || 'Failed to add question');
      }
    } catch (err) {
      console.error('Error submitting question:', err);
      setError('An error occurred while submitting the question.');
    }
  };

  return (
    <div className="min-h-screen mt-14 bg-black text-white p-8">
      <h1 className="text-3xl font-bold mb-6">Add New HR Question</h1>

      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
        <div className="mb-4">
          <label htmlFor="question" className="block text-white text-sm font-bold mb-2">
            HR Question:
          </label>
          <textarea
            id="question"
            rows="4"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          ></textarea>
        </div>
        <div className="mb-4">
          <label htmlFor="suggestion" className="block text-white text-sm font-bold mb-2">
            Suggestion/Demo:
          </label>
          <textarea
            id="suggestion"
            rows="6"
            value={suggestion}
            onChange={(e) => setSuggestion(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          ></textarea>
        </div>
        <div className="flex items-center justify-between">
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Add Question
          </button>
        </div>
        {message && <p className="text-green-500 text-sm mt-4">{message}</p>}
        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
      </form>
    </div>
  );
};

export default AddHrQuestionPage;
