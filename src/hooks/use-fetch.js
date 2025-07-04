'use client';

import { useState } from 'react';

export default function useFetch(asyncFunction) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const fn = async (...args) => {
    setLoading(true);
    setError(null);

    try {
      const result = await asyncFunction(...args); 
      setData(result);
      return result;
    } catch (err) {
      console.error("Error in useFetch:", err);
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, data, fn };
}
