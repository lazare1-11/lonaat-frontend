export const apiFetch = async (url, options = {}) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem("token") : null;

  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
      ...(options.headers || {})
    }
  });

  const text = await res.text();

  if (!res.ok) {
    console.error('❌ FETCH ERROR:', {
      url,
      status: res.status,
      body: text
    });

    throw new Error(text || `Request failed: ${res.status}`);
  }

  try {
    return JSON.parse(text);
  } catch (err) {
    console.error("❌ JSON PARSE ERROR:", text);
    throw new Error("Invalid JSON response");
  }
}
