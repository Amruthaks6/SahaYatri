const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('sahayatri_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (response.ok && !contentType.includes('application/json')) {
    throw new ApiError(
      'Backend API is not connected (received HTML instead of JSON). Configure VITE_API_URL to your deployed backend URL.',
      502
    );
  }

  if (!response.ok) {
    const message =
      typeof data === 'object' && data?.error
        ? data.error
        : `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}
