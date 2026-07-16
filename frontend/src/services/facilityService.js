import api from "./api";

export const getFacilities = async () => {
  const { data } = await api.get("/facilities");
  return data;
};

export const getFacility = async (id) => {
  const { data } = await api.get(`/facilities/${id}`);
  return data;
};
