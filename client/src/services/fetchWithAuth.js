/**
 * Fetch wrapper that automatically adds Authorization header and unwraps
 * the successResponse envelope { success, data: { ... } }
 */
const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('token');
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  return response;
};

/**
 * GET helper — returns unwrapped data object (json.data || json)
 */
export const getJSON = async (url) => {
  const res = await fetchWithAuth(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  const json = await res.json();
  return json.data !== undefined ? json.data : json;
};

export default fetchWithAuth;
