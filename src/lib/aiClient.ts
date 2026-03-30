/**
 * AI Client for Ollama Integration
 * Handles AI content generation requests
 */

import { apiClient } from './apiClient';

export const generateContent = async (prompt: string) => {
  console.log('🤖 AI CLIENT - Generate Content');
  console.log('📝 Prompt:', prompt.substring(0, 100) + '...');

  try {
    const response = await apiClient('/ai/generate-ollama', {
      method: 'POST',
      body: JSON.stringify({ prompt })
    });

    if (response && response.content) {
      console.log('✅ AI Content generated successfully');
      return response.content;
    } else {
      throw new Error('No content in response');
    }
  } catch (error: any) {
    console.error('❌ AI Generation failed:', error);
    throw error;
  }
};

export const generateAIContent = async (productTitle: string, productDescription: string, platform: string) => {
  console.log('🤖 AI CLIENT - Generate AI Content');
  console.log('📦 Product:', productTitle);
  console.log('🎯 Platform:', platform);

  try {
    const response = await apiClient('/ai/generate', {
      method: 'POST',
      body: JSON.stringify({ 
        productTitle, 
        productDescription, 
        platform 
      })
    });

    if (response && response.success) {
      console.log('✅ AI Content generated successfully');
      return response.data;
    } else {
      throw new Error('AI generation failed');
    }
  } catch (error: any) {
    console.error('❌ AI Generation failed:', error);
    throw error;
  }
};

export const checkAIStatus = async () => {
  try {
    const response = await apiClient('/ai/status', {
      method: 'GET'
    });
    return response;
  } catch (error) {
    console.error('❌ AI Status check failed:', error);
    return null;
  }
};
