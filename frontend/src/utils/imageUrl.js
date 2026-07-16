export const FALLBACK_HOTEL_IMAGE =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=85";

const isAbsoluteUrl = (value) => /^https?:\/\//i.test(value || "");

export const getImageUrl = (path, fallback = FALLBACK_HOTEL_IMAGE) => {
  if (!path) return fallback;
  if (isAbsoluteUrl(path)) return path;

  const apiUrl = import.meta.env.VITE_API_URL || "";
  const origin = apiUrl.replace(/\/api\/?$/, "").replace(/\/$/, "");
  let cleanPath = String(path).replace(/^\/+/, "");

  // If path is just a filename (no slashes), it's a restaurant image
  // Restaurant images are stored in uploads/restaurant/
  if (!cleanPath.includes("/")) {
    cleanPath = `uploads/restaurant/${cleanPath}`;
  } else if (!cleanPath.startsWith("uploads/")) {
    // If path has slashes but doesn't start with uploads/, add it
    cleanPath = `uploads/${cleanPath}`;
  }

  return origin ? `${origin}/${cleanPath}` : fallback;
};

export const withImageFallback = (event, fallback = FALLBACK_HOTEL_IMAGE) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = fallback;
};
