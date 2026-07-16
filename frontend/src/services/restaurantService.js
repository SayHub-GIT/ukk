import api from "./api";

export const getRestaurantMenus = async () => {
  const { data } = await api.get("/restaurant-menus");
  return data;
};

export const getRestaurantMenu = async (id) => {
  const { data } = await api.get(`/restaurant-menus/${id}`);
  return data;
};

export const createRestaurantMenu = async (payload) => {
  const { data } = await api.post("/restaurant-menus", payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const updateRestaurantMenu = async (id, payload) => {
  const { data } = await api.put(`/restaurant-menus/${id}`, payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const deleteRestaurantMenu = async (id) => {
  const { data } = await api.delete(`/restaurant-menus/${id}`);
  return data;
};

// === Restaurant Orders ===

export const createRestaurantOrder = async (payload) => {
  const { data } = await api.post("/restaurant-orders", payload);
  return data;
};

export const payRestaurantOrder = async (orderId) => {
  const { data } = await api.post(`/restaurant-orders/${orderId}/pay`);
  return data;
};

export const getMyRestaurantOrders = async () => {
  const { data } = await api.get("/restaurant-orders");
  return data;
};

export const getRestaurantOrderDetail = async (orderId) => {
  const { data } = await api.get(`/restaurant-orders/${orderId}`);
  return data;
};

export const getAllRestaurantOrders = async () => {
  const { data } = await api.get("/restaurant-orders/all");
  return data;
};
