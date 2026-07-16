import { useCallback } from "react";
import { getHotelContents } from "../services/hotelContentService";
import { useApiResource } from "./useApiResource";

export const useHotelContent = () => {
  const request = useCallback(() => getHotelContents(), []);
  const resource = useApiResource(request, "Gagal memuat konten hotel.");

  const contentByKey = resource.data.reduce((items, content) => {
    if (content?.content_key) {
      items[content.content_key] = content;
    }
    return items;
  }, {});

  return {
    ...resource,
    contentByKey,
  };
};
