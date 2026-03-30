export async function safeFetch(url: string) {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    
    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      }
    });
    
    const text = await res.text();

    if (!res.ok) {
      console.error('❌ FETCH ERROR:', {
        url,
        status: res.status,
        body: text
      });
      return null;
    }

    try {
      return JSON.parse(text);
    } catch (err) {
      console.error("❌ JSON PARSE ERROR:", text);
      return null;
    }
  } catch (error) {
    console.error('❌ SAFE FETCH ERROR:', { url, error });
    return null;
  }
}
