import { QUERY_KEYS } from "../constants/queryKeys";
import { apiFetch, is4xxApiError } from "../services/api";
import type { ApiLink } from "../types/common";
import { useQuery } from "@tanstack/react-query";

export function useGetWalletBalance() {
  const {
    data: walletBalanceDetails,
    error: viewBalanceError,
    isPending,
  } = useQuery({
    queryKey: [QUERY_KEYS.WALLET_BALANCE],
    queryFn: async () => {
      const response = await apiFetch<ViewWalletBalanceResponse>(
        "/wallets/me",
        {
          method: "GET",
          requiresAuth: true,
        },
      );

      return response.data;
    },
    retry: (failureCount, error) => {
      if (is4xxApiError(error)) {
        return false;
      }
      return failureCount < 3;
    },
  });

  return { walletBalanceDetails, viewBalanceError, isPending };
}

type ViewWalletBalanceResponse = {
  message: string;
  data: {
    id: string;
    currency: string;
    balance: number;
    locked_balance: number;
    available_balance: number;
    links: Record<string, ApiLink>;
  };
};
