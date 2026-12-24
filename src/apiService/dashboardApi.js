
import axios from "axios";

function getAuthHeaders() {
    const token =
        typeof window !== "undefined"
            ? sessionStorage.getItem("pm_admin_token")
            : null;

    return token
        ? { Authorization: `Bearer ${token}` }
        : {};
}

const API_URL = process.env.NEXT_PUBLIC_BASE_URL;

export const getDashboardDetails = async () => {
    try {
        const response = await axios.get(
            `${API_URL}/api/dashboard/details`,
            {
                headers: {
                    ...getAuthHeaders(),
                    Accept: "application/json",
                },
            }
        );

        return response.data;
    } catch (err) {
        if (err.response) {
            console.error("Server Error:", err.response.status);
            console.error("Response:", err.response.data);

            return err.response.data;
        }

        if (err.request) {
            console.error("No response received from server.");
        } else {
            console.error("Request Error:", err.message);
        }

        return null;
    }
};

export const getTopSellingProducts = async () => {
    try {
        const response = await axios.get(
            `${API_URL}/api/products/top-selling`,
            {
                headers: {
                    ...getAuthHeaders(),
                    Accept: "application/json",
                },
            }
        );

        return response.data;
    } catch (err) {
        if (err.response) {
            console.error("Server Error:", err.response.status);
            console.error("Response:", err.response.data);

            return err.response.data;
        }

        if (err.request) {
            console.error("No response received from server.");
        } else {
            console.error("Request Error:", err.message);
        }

        return null;
    }
};
