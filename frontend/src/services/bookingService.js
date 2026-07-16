import api from "./api";

export const createBooking = async (payload) => {
  const { data } = await api.post("/bookings", payload);
  return data;
};

export const getMyBookings = async () => {
  const { data } = await api.get("/bookings");
  return data;
};

export const getAllBookings = async () => {
  const { data } = await api.get("/bookings/all");
  return data;
};

export const getBookingById = async (id) => {
  const { data } = await api.get(`/bookings/${id}`);
  return data;
};

export const updateBookingStatus = async (id, payload) => {
  const { data } = await api.put(`/bookings/${id}/status`, payload);
  return data;
};