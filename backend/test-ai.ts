import { config } from './src/config';
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: config.openaiApiKey });

async function testAI() {
  console.log('Testing OpenAI API...');
  console.log('API Key configured:', !!config.openaiApiKey);
  
  if (!config.openaiApiKey) {
    console.error('No API key configured!');
    return;
  }

  try {
    const response = await openai.chat.completions.create({
      model: config.openaiModel,
      messages: [{ role: 'user', content: 'Hello, how are you?' }],
    });
    
    console.log('API Response:', response.choices[0]?.message?.content);
    console.log('AI service is working!');
  } catch (error: any) {
    console.error('OpenAI API Error:', error.message);
    if (error.response) {
      console.error('Error details:', error.response.data);
    }
  }
}

testAI();
