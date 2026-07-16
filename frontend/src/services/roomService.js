import api from "./api";

export const getRooms = async () => {
  const { data } = await api.get("/rooms");
  return data;
};

export const getRoom = async (id) => {
  const { data } = await api.get(`/rooms/${id}`);
  return data;
};

export const createRoom = async (payload) => {
    const { data } = await api.post("/rooms", payload);
    return data;
};

export const updateRoom = async (id, payload) => {
    const { data } = await api.put(`/rooms/${id}`, payload);
    return data;
};

export const deleteRoom = async (id) => {
    const { data } = await api.delete(`/rooms/${id}`);
    return data;
};