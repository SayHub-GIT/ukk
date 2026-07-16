import api from "./api";

export const getRoomTypes = async () => {
  const { data } = await api.get("/room-types");
  return data;
};

export const getRoomType = async (id) => {
  const { data } = await api.get(`/room-types/${id}`);
  return data;
};
