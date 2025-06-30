'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

function EditHrQuestionPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;

  const [question, setQuestion] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;

    async function fetchQuestion() {
      try {
        const response = await fetch(`/api/hr-questions/${id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setQuestion(data.question);
        setSuggestion(data.suggestion);
      } catch (error) {
        setError(error);
      } finally {
        setLoading(false);
      }
    }

    fetchQuestion();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch(`/api/hr-questions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question, suggestion }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      alert('Question updated successfully!');
      router.push('/admin/manage-hr-questions'); // Redirect back to the list
    } catch (error) {
      console.error("Error updating question:", error);
      setError(error);
      alert('Failed to update question.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <div className="container mx-auto p-10 bg-gray-950 text-white rounded-lg shadow-2xl mt-12 max-w-2xl border border-blue-800 transition-all duration-300 ease-in-out">
      <h1 className="text-4xl font-extrabold mb-10 text-center text-blue-400 drop-shadow-lg">Edit HR Question</h1>
      <form onSubmit={handleSubmit} className="space-y-10">
        <div>
          <label htmlFor="question" className="block text-sm font-medium text-gray-400 mb-2">Question</label>
          <textarea
            id="question"
            rows="6"
            className="mt-1 block w-full rounded-md border-gray-700 bg-gray-800 text-white shadow-sm focus:border-blue-600 focus:ring-blue-600 focus:ring-2 focus:outline-none sm:text-base p-4 transition duration-200 ease-in-out placeholder-gray-500"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
            placeholder="Enter the HR question..."
          ></textarea>
        </div>
        <div>
          <label htmlFor="suggestion" className="block text-sm font-medium text-gray-400 mb-2">Suggestion</label>
          <textarea
            id="suggestion"
            rows="6"
            className="mt-1 block w-full rounded-md border-gray-700 bg-gray-800 text-white shadow-sm focus:border-blue-600 focus:ring-blue-600 focus:ring-2 focus:outline-none sm:text-base p-4 transition duration-200 ease-in-out placeholder-gray-500"
            value={suggestion}
            onChange={(e) => setSuggestion(e.target.value)}
            placeholder="Enter a suggestion or demo answer..."
          ></textarea>
        </div>
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed text-lg shadow-lg hover:shadow-xl transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-950"
          disabled={submitting}
        >
          {submitting ? 'Updating...' : 'Update Question'}
        </button>
      </form>
    </div>
  );
}

export default EditHrQuestionPage;
