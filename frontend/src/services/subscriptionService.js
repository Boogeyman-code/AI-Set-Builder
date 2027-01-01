import axios from "axios";

const API_URL = "http://127.0.0.1:8001";


const getAuthHeaders = () => {

    const token = localStorage.getItem("token");

    if (!token) {

        throw new Error(
            "Authentication token not found"
        );

    }

    return {
        Authorization: `Bearer ${token}`
    };

};


export const getPlans = async () => {

    const response = await axios.get(
        `${API_URL}/payments/plans`
    );

    return response.data;

};


export const getMySubscription = async () => {

    const response = await axios.get(
        `${API_URL}/payments/my-subscription`,
        {
            headers: getAuthHeaders()
        }
    );

    return response.data;

};


// =====================================================
// CREATE RAZORPAY ORDER
// =====================================================

export const createPaymentOrder = async (
    planCode
) => {

    const response = await axios.post(

        `${API_URL}/payments/create-order`,

        {
            plan_code: planCode
        },

        {
            headers: getAuthHeaders()
        }

    );

    return response.data;

};