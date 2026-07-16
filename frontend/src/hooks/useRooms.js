import { useCallback } from "react";
import { getRooms } from "../services/roomService";
import { useApiResource } from "./useApiResource";

export const useRooms = () => {
  const request = useCallback(() => getRooms(), []);
  const resource = useApiResource(request, "Gagal memuat data kamar.");

  const featuredRooms = resource.data
    .filter((room) => room.room_status === "available")
    .slice(0, 3);

  return {
    ...resource,
    featuredRooms,
  };
};
