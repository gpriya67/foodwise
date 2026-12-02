import { axiosInstance } from "./config.api";


export const createBooking = async (data) => {
  const response = await axiosInstance.post("/bookings", data);
  return response.data;
};


export const getMyBookings = async () => {
  const response = await axiosInstance.get("/bookings/my-bookings");
  return response.data;
};

export const getBookingById = async (id) => {
  const response = await axiosInstance.get(`/bookings/${id}`);
  return response.data;
};


export const cancelBooking = async (id, reason) => {
  const response = await axiosInstance.delete(`/bookings/${id}`, {
    data: { reason },
  });
  return response.data;
};

