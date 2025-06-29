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
        // If fetch fails, return mock data
        console.warn('GlobalApi: Returning mock data due to API fetch error.');
        return {
          data: {
            data: {
              title: 'Sample Resume',
              themeColor: '#9f5bff',
              personalDetails: {
                firstName: 'John',
                lastName: 'Doe',
                jobTitle: 'Software Developer',
                email: 'john@example.com',
                phone: '123-456-7890',
                address: 'New York, NY',
                linkedin: 'https://linkedin.com/in/johndoe',
                portfolio: 'https://johndoe.dev'
              },
              summery: 'Experienced software developer with a passion for building scalable applications.',
              experience: [{
                company: 'Tech Corp',
                position: 'Senior Developer',
                startDate: '2020-01',
                endDate: '2023-12',
                description: 'Led development of multiple projects.'
              }],
              education: [{
                school: 'University of Technology',
                degree: 'Bachelor of Computer Science',
                startDate: '2016',
                endDate: '2020'
              }],
              skills: ['JavaScript', 'React', 'Node.js', 'Python'],
              projects: [{
                title: 'E-commerce Platform',
                description: 'Built a full-stack e-commerce solution.'
              }],
              achievements: ['Best Developer Award 2023'],
              certifications: ['AWS Certified Developer']
            }
          }
        };
      }
      
      const data = await resp.json(); // This parses the JSON body
      console.log('GlobalApi: Parsed JSON data:', data);
      
      // Simplify check: if data.data is falsy OR data.data is an array, return mock data
      if (!data?.data || Array.isArray(data.data)) { 
         console.warn('GlobalApi: Invalid API response format or missing expected data structure (data.data is falsy or an array). Returning mock data.', data);
         console.log('GlobalApi: --- Returning mock data from IF block ---');
         return {
           data: {
             data: {
               title: 'Sample Resume',
               themeColor: '#9f5bff',
               personalDetails: {
                 firstName: 'John',
                 lastName: 'Doe',
                 jobTitle: 'Software Developer',
                 email: 'john@example.com',
                 phone: '123-456-7890',
                 address: 'New York, NY',
                 linkedin: 'https://linkedin.com/in/johndoe',
                 portfolio: 'https://johndoe.dev'
               },
               summery: 'Experienced software developer with a passion for building scalable applications.',
               experience: [{
                 company: 'Tech Corp',
                 position: 'Senior Developer',
                 startDate: '2020-01',
                 endDate: '2023-12',
                 description: 'Led development of multiple projects.'
               }],
               education: [{
                 school: 'University of Technology',
                 degree: 'Bachelor of Computer Science',
                 startDate: '2016',
                 endDate: '2020'
               }],
               skills: ['JavaScript', 'React', 'Node.js', 'Python'],
               projects: [{
                 title: 'E-commerce Platform',
                 description: 'Built a full-stack e-commerce solution.'
               }],
               achievements: ['Best Developer Award 2023'],
               certifications: ['AWS Certified Developer']
             }
           }
         };
      }
      
      console.log('GlobalApi: Check passed. Returning fetched data.', data);
      return data; // Returns the data object { data: { data: ... } } if format is correct
    } catch (error) {
      console.error('GlobalApi: Error in catch block:', error);
      console.log('GlobalApi: Full error object in catch:', error);
      // For any other unexpected errors during fetch or parsing, re-throw
      throw error;
    }
  }
};

export default GlobalApi;
