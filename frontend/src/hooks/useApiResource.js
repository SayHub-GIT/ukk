import { useCallback, useEffect, useState } from "react";

const getErrorMessage = (error, fallbackMessage) =>
  error?.response?.data?.message || error?.message || fallbackMessage;

export const useApiResource = (request, fallbackMessage = "Gagal memuat data.") => {
  const [data, setData] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await request();
      setData(result.data || []);
    } catch (requestError) {
      setData([]);
      setError(getErrorMessage(requestError, fallbackMessage));
    } finally {
      setLoading(false);
    }
  }, [fallbackMessage, request]);

  useEffect(() => {
    let active = true;

    request()
      .then((result) => {
        if (active) setData(result.data || []);
      })
      .catch((requestError) => {
        if (active) {
          setData([]);
          setError(getErrorMessage(requestError, fallbackMessage));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fallbackMessage, request]);

  return { data, error, loading, refetch };
};
