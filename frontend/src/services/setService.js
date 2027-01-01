import axios from "axios";

const API_URL = "http://127.0.0.1:8001";


const getAuthHeaders = () => {

    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("Authentication token not found");
    }

    return {
        Authorization: `Bearer ${token}`
    };
};


export const getMySets = async () => {

    const response = await axios.get(
        `${API_URL}/sets/my-sets`,
        {
            headers: getAuthHeaders()
        }
    );

    return response.data;
};


export const deleteSet = async (setId) => {

    const numericSetId = Number(setId);

    if (
        !Number.isInteger(numericSetId) ||
        numericSetId <= 0
    ) {
        throw new Error("Invalid set ID");
    }

    const response = await axios.delete(
        `${API_URL}/sets/${numericSetId}`,
        {
            headers: getAuthHeaders()
        }
    );

    return response.data;
};