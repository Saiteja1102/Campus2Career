// Quick test for Gemini API connection
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || 'AIzaSyCczjhKlAJdglLW6jnf6RGBe4LcOxjO2nE';

console.log('Testing Gemini API...');
console.log('API Key (first 10 chars):', apiKey.substring(0, 10) + '...\n');

// First, list available models
console.log('Fetching available models...');
try {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
  const data = await response.json();
  
  if (data.error) {
    console.log('❌ API Key Error:', data.error.message);
  } else {
    console.log('\n✅ Available models that support generateContent:');
    const contentModels = data.models.filter(m => 
      m.supportedGenerationMethods?.includes('generateContent')
    );
    contentModels.slice(0, 10).forEach(m => console.log('  -', m.name.replace('models/', '')));
    
    // Try to use first available model
    if (contentModels.length > 0) {
      const modelName = contentModels[0].name.replace('models/', '');
      console.log(`\nTesting with model: ${modelName}`);
      
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent('Say hello');
      console.log('✅ SUCCESS! Response:', result.response.text());
    }
  }
} catch (error) {
  console.log('❌ ERROR:', error.message);
}
