import { useCallback } from "react";
import { getFacilities } from "../services/facilityService";
import { useApiResource } from "./useApiResource";

export const useFacilities = () => {
  const request = useCallback(() => getFacilities(), []);
  const resource = useApiResource(request, "Gagal memuat fasilitas hotel.");

  const activeFacilities = resource.data.filter(
    (facility) => facility.is_active !== 0 && facility.is_active !== false,
  );

  return {
    ...resource,
    activeFacilities,
  };
};
