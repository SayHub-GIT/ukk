import api from "./api";

export const createPayment = async (payload) => {
  const { data } = await api.post("/payments", payload);
  return data;
};

export const getMyPayments = async () => {
  const { data } = await api.get("/payments/my");
  return data;
};

export const getAllPayments = async () => {
  const { data } = await api.get("/payments");
  return data;
};

// Admin: sync payment status from Midtrans
export const syncPaymentStatus = async (invoice) => {
  const { data } = await api.post("/payments/sync", { invoice });
  return data;
};

// Admin: get pending payments
export const getPendingPayments = async () => {
  const { data } = await api.get("/payments/pending");
  return data;
};