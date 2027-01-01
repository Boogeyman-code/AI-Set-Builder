import axios from "axios";

const API_URL = "http://127.0.0.1:8001";

export const getDashboard = async () => {

    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("Missing auth token. Please login again.");
    }

    const response = await axios.get(
        `${API_URL}/dashboard/`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};