import { useCallback } from "react";
import { getRestaurantMenus } from "../services/restaurantService";
import { useApiResource } from "./useApiResource";

export const useRestaurant = () => {
  const request = useCallback(() => getRestaurantMenus(), []);
  const resource = useApiResource(request, "Gagal memuat menu restoran.");

  const featuredMenus = resource.data
    .filter((menu) => menu.is_available !== 0 && menu.is_available !== false)
    .slice(0, 3);

  return {
    ...resource,
    featuredMenus,
  };
};
