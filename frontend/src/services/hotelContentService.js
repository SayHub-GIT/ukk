import api from "./api";

export const getHotelContents = async () => {
  const { data } = await api.get("/hotel-contents");
  return data;
};

export const getHotelContent = async (id) => {
  const { data } = await api.get(`/hotel-contents/${id}`);
  return data;
};
