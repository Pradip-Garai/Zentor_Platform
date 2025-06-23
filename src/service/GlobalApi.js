// src/service/GlobalApi.js
// This is a placeholder. Add your API logic here as needed.

const GlobalApi = {
  async UpdateResumeDetail(resumeId, data) {
    // Call your Next.js API route to update resume details
    const resp = await fetch(`/api/resume?id=${resumeId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return resp.json();
  },
};

export default GlobalApi;
