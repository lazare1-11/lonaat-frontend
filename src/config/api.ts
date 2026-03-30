// Central API configuration - CACHE BUSTING VERSION 2.0
console.log(' API Config Loading - Timestamp:', new Date().toISOString());
console.log(' Raw NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);

// Force localhost:4000 as fallback (no /api)
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
console.log(' Final API_BASE_URL:', API_URL);

export const API_BASE_URL = API_URL;