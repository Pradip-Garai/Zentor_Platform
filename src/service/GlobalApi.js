// src/service/GlobalApi.js
// This is a placeholder. Add your API logic here as needed.

const GlobalApi = {
  async DeleteResumeById(resumeId) {
    if (!resumeId) throw new Error('Resume ID is required');
    try {
      const resp = await fetch(`/api/resume?id=${resumeId}`, {
        method: 'DELETE',
      });
      if (!resp.ok) {
        const error = await resp.text();
        throw new Error(`Failed to delete resume: ${error}`);
      }
      return resp.json();
    } catch (error) {
      console.error('Error deleting resume:', error);
      throw error;
    }
  },
  async UpdateResumeDetail(resumeId, data) {
    if (!resumeId) throw new Error('Resume ID is required');
    if (!data) throw new Error('Data is required for update');

    try {
      const resp = await fetch(`/api/resume?id=${resumeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!resp.ok) {
        const error = await resp.text();
        throw new Error(`Failed to update resume: ${error}`);
      }

      return resp.json();
    } catch (error) {
      console.error('Error updating resume:', error);
      throw error;
    }
  },

  async GetResumeById(resumeId) {
    if (!resumeId) throw new Error('Resume ID is required');

    try {
      console.log('GlobalApi: Attempting to fetch resume for ID:', resumeId);
      const resp = await fetch(`/api/resume?id=${resumeId}`);
      console.log('GlobalApi: Fetch response received.', resp);
      
      // Check for HTTP errors first
      if (!resp.ok) {
        console.error('GlobalApi: API fetch failed with status:', resp.status, resp.statusText);
        throw new Error('Failed to fetch resume from API.');
      }
      
      const data = await resp.json(); // This parses the JSON body
      console.log('GlobalApi: Parsed JSON data:', data);
      
      // If data.data is falsy or not an object, throw error
      if (!data?.data || typeof data.data !== 'object') {
        throw new Error('Resume not found or invalid data structure.');
      }
      
      console.log('GlobalApi: Check passed. Returning fetched data.', data);
      return data; // Returns the data object { data: { ... } } if format is correct
    } catch (error) {
      console.error('GlobalApi: Error in catch block:', error);
      throw error;
    }
  }
};

export default GlobalApi;
