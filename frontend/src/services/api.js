export const SERVER_URL = import.meta.env.VITE_API_URL || '';
const API_BASE_URL = `${SERVER_URL}/api`;

export const apiRequest = async (endpoint, method = 'GET', body = null) => {
  const token = localStorage.getItem('pulsealpha_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Server request failed');
  }
  return data;
};

// Base64 image data-va file-aa maathi Express /api/upload-ku anuppum
export const uploadDocumentImage = async (dataUrl) => {
  if (!dataUrl || !dataUrl.startsWith('data:')) return dataUrl || '';

  const token = localStorage.getItem('pulsealpha_token');
  const blobRes = await fetch(dataUrl);
  const blob = await blobRes.blob();

  const formData = new FormData();
  formData.append('photo', blob, `doc-${Date.now()}.png`);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Photo upload failed');
  }
  return data.photoUrl;
};


