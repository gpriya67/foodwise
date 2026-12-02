import { axiosInstance } from "./config.api";

export const getFood = async () => {
  const response = await axiosInstance.get("/foods/weekly");
  return response.data;
};

export const createFood = async (data) => {
  const response = await axiosInstance.post("/foods", data);
  return response.data;
};

export const getFoodDay = async (day) => {
  const response = await axiosInstance.get(`/foods/day/${day}`);
  return response.data;
};

export const deleteFood = async (id) => {
  const response = await axiosInstance.delete(`/foods/${id}`);
  return response.data;
};

export const updateFood = async (id, data) => {
  const response = await axiosInstance.put(`/foods/${id}`, data);
  return response.data;
};
