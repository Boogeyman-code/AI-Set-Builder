import axios from "axios";

const API_URL = "http://127.0.0.1:8001";

const ALLOWED_BASE_URL = API_URL;

const safeGet = (path) => axios.get(`${ALLOWED_BASE_URL}${path}`);
const safeDelete = (path) => axios.delete(`${ALLOWED_BASE_URL}${path}`);

export const getMySets = async (userId) => {

    if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
        throw new Error("Invalid user ID");
    }

    const response = await safeGet(`/sets/my-sets/${userId}`);
    return response.data;
};

export const deleteSet = async (setId) => {

    if (!Number.isInteger(Number(setId)) || Number(setId) <= 0) {
        throw new Error("Invalid set ID");
    }

    await safeDelete(`/sets/${setId}`);
};