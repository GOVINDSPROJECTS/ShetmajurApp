import apiClient from './apiClient';

export const authService = {
    requestOtp: async (mobileNumber: string) => {
        const response = await apiClient.post('/auth/otp/request', {
            mobile_number: mobileNumber,
        });
        return response.data;
    },

    verifyOtp: async (mobileNumber: string, otp: string) => {
        const response = await apiClient.post('/auth/otp/verify', {
            mobile_number: mobileNumber,
            otp,
        });
        return response.data;
    },

    getUser: async () => {
        const response = await apiClient.get('/user');
        return response.data;
    },
};
