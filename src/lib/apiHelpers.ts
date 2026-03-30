/**
 * API Helper Functions
 * Centralized API utilities for making requests to the backend
 */

import { API_BASE_URL } from '@/config/api';

/**
 * Get the full API URL with /api prefix
 */
export const getApiUrl = (endpoint: string = '') => {
  const baseUrl = `${API_BASE_URL}/api`;
  return endpoint ? `${baseUrl}${endpoint}` : baseUrl;
};

/**
 * Make an authenticated API request
 */
export const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(getApiUrl(endpoint), {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

/**
 * Example usage:
 * 
 * // Fetch products
 * const products = await apiRequest('/products');
 * 
 * // Create a product
 * const newProduct = await apiRequest('/products', {
 *   method: 'POST',
 *   body: JSON.stringify({ name: 'Product Name', price: 99 })
 * });
 */
