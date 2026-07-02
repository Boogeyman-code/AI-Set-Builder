import axios from "axios";

const API_URL = "http://127.0.0.1:8001";

export const registerUser = async (userData) => {

    const response = await axios.post(

        `${API_URL}/auth/register`,

        userData

    );

    return response.data;

};

export const loginUser = async (credentials) => {

    const response = await axios.post(

        `${API_URL}/auth/login`,

        credentials

    );

    return response.data;

};

export const getCurrentUser = async (token) => {

    const response = await axios.get(

        `${API_URL}/users/me`,

        {

            headers: {

                Authorization: `Bearer ${token}`

            }

        }

    );

    return response.data;

};