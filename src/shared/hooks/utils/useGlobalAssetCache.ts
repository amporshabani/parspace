import { useQuery } from "@tanstack/react-query";

export const useGlobalAssetCache = (url: string | null) => {
  return useQuery({
    queryKey: ["avatar-cache", url],
    queryFn: async () => {
      if (!url) return null;

      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch avatar");

      const blob = await response.blob();
      return URL.createObjectURL(blob);
    },
    enabled: !!url,
    staleTime: Infinity, 
    gcTime: Infinity, 
  });
};
