import axios from "axios";

const API_URL = "http://127.0.0.1:8001";

export const generateAndSaveSet = async (data) => {

    const response = await axios.post(
        `${API_URL}/sets/generate-and-save`,
        data
    );

    return response.data;
};