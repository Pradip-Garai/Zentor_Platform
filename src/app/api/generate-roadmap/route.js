import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request) {
  try {
    const { topic } = await request.json();
    
    if (!topic || topic.trim() === '') {
      return NextResponse.json(
        { error: 'Topic is required' },
        { status: 400 }
      );
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo-0613',
      messages: [
        {
          role: 'system',
          content: `You are a specialized educational roadmap generator. Create a comprehensive learning path for the topic provided.
          The roadmap should include sections with sequential learning nodes. Each node should have a title, description, required skills, and learning resources.`
        },
        {
          role: 'user',
          content: `Generate a detailed learning roadmap for ${topic} development. 
          Format your response as a JSON object with the following structure:
          {
            "id": "unique-id",
            "title": "Title of the roadmap",
            "description": "Brief description of the roadmap",
            "lastUpdated": "Current date",
            "sections": [
              {
                "title": "Section title (numbered)",
                "nodes": [
                  {
                    "id": "unique-node-id",
                    "title": "Node title",
                    "description": "Detailed description",
                    "resources": [
                      { "title": "Resource title", "url": "Resource URL" }
                    ],
                    "skills": ["Skill 1", "Skill 2"]
                  }
                ]
              }
            ]
          }
          Include 3-4 sections with 3-4 nodes each. Make resources actual, real links to documentation, tutorials, or courses.`
        }
      ],
      temperature: 0.7,
      max_tokens: 2500,
      response_format: { type: 'json_object' }
    });

    const generatedRoadmap = JSON.parse(response.choices[0].message.content);
    
    return NextResponse.json(generatedRoadmap);
  } catch (error) {
    console.error('Error generating roadmap:', error);
    
    return NextResponse.json(
      { error: 'Failed to generate roadmap', details: error.message },
      { status: 500 }
    );
  }
}
