import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_BASE_URL;

function getAuthHeaders() {
    const token =
        typeof window !== "undefined"
            ? sessionStorage.getItem("pm_admin_token")
            : null;

    return token
        ? { Authorization: `Bearer ${token}` }
        : {};
}

export const createParent = async (categoryData) => {
    try{

        const response = await axios.post(`${API_URL}/api/recipe-categories`,
            categoryData,
            {
                headers: {
                    ...getAuthHeaders(),
                    Accept: "application/json",
                },
            }
        );

        return response.data;
    }catch(err){
        if (err.response) {
            if (err.response) {
                console.error("Server Error:", err.response.status);
                console.error("Response:", err.response.data);
            } else if (err.request) {
                console.error("No response received from server.");
            } else {
                console.error("Request error:", err.message);
            }

            return err.response?.data;
        }

        return null;
    }
}

export const updateParentCategory = async (id,categoryData) => {

    try{
        const response = await axios.put(`${API_URL}/api/recipe-categories/${id}`,
            categoryData,
            {
                headers: {
                    ...getAuthHeaders(),
                    Accept: "application/json",
                },
            }
        );

        return response.data;
    }
    catch(err){
        if (err.response) {
            if (err.response) {
                console.error("Server Error:", err.response.status);
                console.error("Response:", err.response.data);
            } else if (err.request) {
                console.error("No response received from server.");
            } else {
                console.error("Request error:", err.message);
            }

            return err.response?.data;
        }

        return null;
    }
}

export const updateParentCategoryStatus = async (id) => {
    try{
        const response = await axios.patch(`${API_URL}/api/recipe-categories/status/${id}`,
            {},
            {
                headers: {
                    ...getAuthHeaders(),
                    Accept: "application/json",
                },
            }
        );

        return response.data;
    }
    catch(err){
        if (err.response) {
            if (err.response) {
                console.error("Server Error:", err.response.status);
                console.error("Response:", err.response.data);
            } else if (err.request) {
                console.error("No response received from server.");
            } else {
                console.error("Request error:", err.message);
            }

            return err.response?.data;
        }

        return null;
    }
}

export const deleteParentCategory = async (id) => {
    try{
        const response = await axios.delete(`${API_URL}/api/recipe-categories/${id}`,
            {
                headers: {
                    ...getAuthHeaders(),
                    Accept: "application/json",
                },
            }
        );

        return response.data;
    }
    catch(err){
        if (err.response) {
            if (err.response) {
                console.error("Server Error:", err.response.status);
                console.error("Response:", err.response.data);
            } else if (err.request) {
                console.error("No response received from server.");
            } else {
                console.error("Request error:", err.message);
            }

            return err.response?.data;
        }

        return null;
    }
}

export const getCategory = async (page=1, limit=20) => {
    try{
        const response = await axios.get(`${API_URL}/api/recipe-categories/dashboard/all?page=${page}&limit=${limit}`,
            {
                headers: {
                    ...getAuthHeaders(),
                    Accept: "application/json",
                },
            }
        );

        return response.data;
    }
    catch(err){
        if (err.response) {
            if (err.response) {
                console.error("Server Error:", err.response.status);
                console.error("Response:", err.response.data);
            } else if (err.request) {
                console.error("No response received from server.");
            } else {
                console.error("Request error:", err.message);
            }

            return err.response?.data;
        }

        return null;
    }
}