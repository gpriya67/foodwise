
import { axiosInstance } from "./config.api";


export const registerStudent = async (data) => {
  try {
    console.log("Register API called:", data);

    const response = await axiosInstance.post(
      "/auth/register",
      data
    );

    console.log("Register response:", response.data);

    return response.data;
  } catch (error) {
    console.error("Register API error:", error.response?.data || error.message);
    throw error;
  }
};


export const loginStudent = async (data) => {
  try {
    console.log("Login API called:", data);

    const response = await axiosInstance.post(
      "/auth/login",
      data
    );

    console.log("Login response:", response.data);

    return response.data;
  } catch (error) {
    console.error("Login API error:", error.response?.data || error.message);
    throw error;
  }
};
