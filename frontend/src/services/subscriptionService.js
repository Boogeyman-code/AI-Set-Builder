import axios from "axios";

const API_URL = "http://127.0.0.1:8001";


export const getPlans = async () => {

    const response = await axios.get(
        `${API_URL}/payments/plans`
    );

    return response.data;

};