import { axiosInstance } from "./config.api";


export const getAdminBookings = async ({ date, mealType } = {}) => {
  const response = await axiosInstance.get("/admin/bookings", {
    params: {
      ...(date ? { date } : {}),
      ...(mealType ? { mealType } : {}),
    },
  });
  return response.data;
};


export const updateBookingStatus = async (id, status) => {
  const response = await axiosInstance.patch(`/admin/bookings/${id}/status`, {
    status,
  });
  return response.data;
};