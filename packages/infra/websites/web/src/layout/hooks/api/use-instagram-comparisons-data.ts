import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/api/query-keys";
import { getInstagramComparisons } from "@/api/requests/instagram";

type UseInstagramComparisonsDataInput = {
  projectId: string;
  collectionId: string;
  enabled: boolean;
};

export function useInstagramComparisonsData({
  projectId,
  collectionId,
  enabled,
}: UseInstagramComparisonsDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.instagramComparisons(projectId, collectionId),
    queryFn: () => getInstagramComparisons(projectId, collectionId),
    enabled,
  });

  return {
    state: {
      data: query.data,
      isLoading: query.isLoading,
      isError: query.isError,
      error: query.error,
    },
    actions: {
      refetch: query.refetch,
    },
  };
}
