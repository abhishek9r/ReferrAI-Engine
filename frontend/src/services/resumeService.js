import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };
};

export const resumeService = {
    listResumes: async () => {
        const response = await axios.get(`${API_BASE_URL}/resumes/list/`, getAuthHeaders());
        return response.data;
    },

    uploadResume: async (formData) => {
        const response = await axios.post(`${API_BASE_URL}/resumes/upload/`, formData, {
            headers: {
                ...getAuthHeaders().headers,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },

    saveManualResume: async (resumeData) => {
        const response = await axios.post(`${API_BASE_URL}/resumes/save-manual/`, resumeData, getAuthHeaders());
        return response.data;
    },

    deleteResume: async (id) => {
        const response = await axios.delete(`${API_BASE_URL}/resumes/delete/${id}/`, getAuthHeaders());
        return response.data;
    },

    polishResumeField: async (fieldName, content) => {
        const response = await axios.post(`${API_BASE_URL}/ai/generate-resume-field/`, {
            field_name: fieldName,
            content: content
        }, getAuthHeaders());
        return response.data;
    }
};
