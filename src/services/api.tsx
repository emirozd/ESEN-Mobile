// src/services/api.ts
import axios from 'axios';
import type {
    UserRegistrationDto,
    GenerateOutbreakRequestDto
} from '../types';
// Temel URL ayarı
const BASE_URL = 'https://esen-backend.onrender.com';

// Axios instance oluşturma (İleride token eklemek istersen interceptor kullanabilmek için)
const apiClient = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const esenApi = {
    // Kullanıcı Servisi (User Service)
    register: async (dto: UserRegistrationDto) => {
        const response = await apiClient.post('/api/User/register', dto);
        return response.data;
    },

    login: async (email: string, password: string) => {
        const response = await apiClient.post('/api/User/login', { email, password });
        // assuming response.data contains { userId: string } or similar
        return response.data;
    },

    getUserInfo: async (userId: string) => {
        const response = await apiClient.get(`/api/User/getinfo/${encodeURIComponent(userId)}`);
        return response.data;
    },

    followRegion: async (userId: string, regionId: string) => {
        const response = await apiClient.post(`/api/User/${encodeURIComponent(userId)}/follow/${encodeURIComponent(regionId)}`);
        return response.data;
    },

    unfollowRegion: async (userId: string, regionId: string) => {
        const response = await apiClient.post(`/api/User/${encodeURIComponent(userId)}/unfollow/${encodeURIComponent(regionId)}`);
        return response.data;
    },

    // Bildirim Servisi (Notification Service)
    getNotifications: async (userId: string) => {
        const response = await apiClient.get(`/api/Notification/get/${encodeURIComponent(userId)}`);
        return response.data;
    },

    // Mock & Salgın Servisi
    analyzeOutbreak: async (regionId: string) => {
        const response = await apiClient.get(`/api/Outbreak/analyze/${encodeURIComponent(regionId)}`);
        return response.data;
    },

    generateOutbreak: async (dto: GenerateOutbreakRequestDto) => {
        const response = await apiClient.post('/api/Seed/generate-outbreak', dto);
        return response.data;
    },
    getAllRegions: async () => {
        const response = await apiClient.get('/api/User/regions');
        return response.data;
    },
};