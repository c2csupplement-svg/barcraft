
import axios from "axios";

const BASE_URL = `${process.env.NEXT_PUBLIC_BASE_URL}/api/banners`;


const getHeaders = (isMultipart = false) => ({
    ...(isMultipart ? {} : { "Content-Type": "application/json" }),
    Authorization: `Bearer ${sessionStorage.getItem("pm_admin_token")}`,
});

const handleError = (error, message) => {
    console.error(message, error.response?.data || error.message);

    return error.response?.data || {
        success: false,
        message: error.message || message,
    };
};

export const getBanner = async () => {
    try {
        const response = await axios.get(
            `${BASE_URL}/dashboard/all`,
            { headers: getHeaders() }
        );

        return response.data;
    } catch (error) {
        return handleError(error, "Failed to fetch banners");
    }
};


export const createBanner = async (bannerData) => {
    try {
        const response = await axios.post(
            BASE_URL,
            bannerData,
            { headers: getHeaders(true) }
        );

        return response.data;
    } catch (error) {
        return handleError(error, "Failed to create banner");
    }
};

export const updateBanner = async (id, bannerData) => {
    try {
        const response = await axios.put(
            `${BASE_URL}/dashboard/${id}`,
            bannerData,
            { headers: getHeaders(true) }
        );

        return response.data;
    } catch (error) {
        return handleError(error, "Failed to update banner");
    }
};

export const deleteBanner = async (id) => {
    try {
        const response = await axios.delete(
            `${BASE_URL}/dashboard/${id}`,
            { headers: getHeaders() }
        );

        return response.data;
    } catch (error) {
        return handleError(error, "Failed to delete banner");
    }
};
