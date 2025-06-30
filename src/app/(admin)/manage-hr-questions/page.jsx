'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

function ManageHrQuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchQuestions() {
      try {
        const response = await fetch('/api/hr-questions');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setQuestions(data);
      } catch (error) {
        setError(error);
      } finally {
        setLoading(false);
      }
    }

    fetchQuestions();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <div className="container mx-auto p-4 mt-18">
      <h1 className="text-2xl font-bold mb-4">Manage HR Questions</h1>
      <Link href="/add-hr-question" className="bg-blue-500 text-white px-4 py-2 rounded mb-4 inline-block">
        Add New Question
      </Link>
      <ul>
        {questions.map((question) => (
          <li key={question.id} className="border-b py-2 flex items-center mt-5 mb-5">
            <div className="flex-grow mr-4 mt-8">
              <p className="font-semibold">{question.question}</p>
              <p className="text-sm text-gray-600">Suggestion: {question.suggestion}</p>
            </div>
            <div className="flex-shrink-0">
              <Link href={`/admin/manage-hr-questions/${question.id}`} className="text-blue-500 mr-2">Edit</Link>
              <button
                onClick={() => handleDelete(question.id)}
                className="text-red-500"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );

  async function handleDelete(id) {
    if (confirm('Are you sure you want to delete this question?')) {
      try {
        const response = await fetch(`/api/hr-questions/${id}`, {
          method: 'DELETE',
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        // Remove the deleted question from the state
        setQuestions(questions.filter(q => q.id !== id));
      } catch (error) {
        console.error("Error deleting question:", error);
        alert("Failed to delete question.");
      }
    }
  }
}

export default ManageHrQuestionsPage;
