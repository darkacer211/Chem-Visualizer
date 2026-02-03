import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api/',
    headers: {
        'Content-Type': 'application/json',
    }
});

// Add interceptor to inject token from localStorage
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Token ${token}`;
    }
    return config;
});

export const uploadCSV = (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('upload/', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
};

export const getStats = (batchId = null) => {
    const url = batchId ? `stats/${batchId}/` : 'stats/';
    return api.get(url);
};

export const getHistory = () => {
    return api.get('history/');
};

// Direct link causes 401 because it misses the auth header.
// Use this to download via axios instead.
export const downloadPDF = (batchId) => {
    return api.get(`pdf/${batchId}/`, {
        responseType: 'blob'
    });
};

export default api;
