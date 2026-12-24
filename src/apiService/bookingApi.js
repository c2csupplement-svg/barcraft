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


export const getBooking = async (page, limit) => {
    try {
        const response = await axios.get(
            `${API_URL}/api/bookings?page=${page}&limit=${limit}`,
            {
                headers: {
                    ...getAuthHeaders(),
                    Accept: "application/json",
                },
            }
        );

        return response.data
    }
    catch (err) {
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

export const updateBookingStatus = async (id, status) => {
    try {
        const response = await axios.patch(
            `${API_URL}/api/bookings/${id}`,
            { status: status },
            {
                headers: {
                    ...getAuthHeaders(),
                    Accept: "application/json",
                },
            }
        );

        return response.data
    }
    catch (err) {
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

export const deleteBookingStatus = async (id) => {
    try{
        const response =  await axios.delete(
            `${API_URL}/api/bookings/${id}`,
           {
                headers: {
                    ...getAuthHeaders(),
                    Accept: "application/json",
                },
            }
        );

        return response.data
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

export const searchBooking = async (searchValue, page, limit) => {
    try{
        const response = await axios.get(
            `${API_URL}/api/bookings/search?q=${searchValue}&page=${page}&limit=${limit}`,
           {
                headers: {
                    ...getAuthHeaders(),
                    Accept: "application/json",
                },
            }
        );

        return response.data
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