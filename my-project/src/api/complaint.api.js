import { axiosInstance } from "./config.api";

export const createComplaint = async (data) => {
  const response = await axiosInstance.post("/complaints", data);
  return response.data;
};

export const getMyComplaints = async () => {
  const response = await axiosInstance.get("/complaints/my");
  return response.data;
};

export const getAllComplaints = async (status = "") => {
  const response = await axiosInstance.get("/complaints", {
    params: status ? { status } : {},
  });
  return response.data;
};

export const updateComplaint = async (id, data) => {
  const response = await axiosInstance.patch(`/complaints/${id}`, data);
  return response.data;
};
