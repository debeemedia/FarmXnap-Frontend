import { Button } from "../components/Button";
import { ErrorMessage } from "../components/ErrorMessage";
import styles from "./WalletTopup.module.css";
import { formatPrice } from "../utils/helpers";
import { useGetWalletBalance } from "../hooks/useGetWalletBalance";
import { useState } from "react";
import { apiFetch } from "../services/api";
import { useMutation } from "@tanstack/react-query";
import type { ApiLink } from "../types/common";
import { APP_ROUTES } from "../routes";

export function WalletTopup() {
  const { walletBalanceDetails, viewBalanceError, isPending } =
    useGetWalletBalance();

  const [error, setError] = useState<string | null>(null);
  const [amount, setAmount] = useState<string>("");

  const mutation = useMutation({
    mutationFn: (initializeTopupLink: ApiLink) => {
      return apiFetch<WalletTopupInitializationResponse>(
        initializeTopupLink.href,
        {
          method: initializeTopupLink.method,
          body: JSON.stringify({
            amount: Number(amount),
            callback_url: `${window.location.origin}${APP_ROUTES.FARMER_DASHBOARD.WALLET}`,
          }),
          requiresAuth: true,
        },
      );
    },
    onSuccess: (response) => {
      // Redirect to the authorization url returned in the response
      window.location.href = response.data.authorization_url;
    },
  });

  const handleTopupInitialize = () => {
    const initializeTopupLink = walletBalanceDetails?.links.initialize_topup;

    if (!initializeTopupLink) {
      setError(
        "Wallet topup initialization endpoint not provided by server. Please try again later.",
      );
      return;
    }

    setError(null);

    mutation.mutate(initializeTopupLink);
  };

  return (
    <section className={styles.container} aria-label="Wallet top up">
      <header className={styles.header}>
        <h2 className={styles.title}>Top Up Wallet</h2>
        <p className={styles.subtitle}>Add funds to your balance</p>
      </header>

      <div className={styles.balanceCard}>
        {viewBalanceError && (
          <ErrorMessage errorMessage={viewBalanceError.message} />
        )}

        <div className={styles.balanceRow}>
          <span className={styles.balanceLabel}>Available balance</span>
          <strong className={styles.balanceAmount}>
            {isPending
              ? "..."
              : walletBalanceDetails
                ? formatPrice(walletBalanceDetails.available_balance)
                : "N/A"}
          </strong>
        </div>
        <hr className={styles.divider} />
        <div className={styles.balanceRow}>
          <span className={styles.balanceLabelMuted}>Locked balance</span>
          <span className={styles.balanceAmountMuted}>
            {isPending
              ? "..."
              : walletBalanceDetails
                ? formatPrice(walletBalanceDetails.locked_balance)
                : "N/A"}
          </span>
        </div>
      </div>

      <div className={styles.amountSection}>
        <label htmlFor="topup-amount" className={styles.label}>
          Amount
        </label>
        <input
          id="topup-amount"
          type="number"
          step="50"
          min="50"
          className={styles.amountInput}
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <div className={styles.presets} role="group" aria-label="Quick amounts">
          <Button
            type="button"
            className={styles.presetBtn}
            onClick={() => setAmount("1000")}
          >
            ₦1,000
          </Button>
          <Button
            type="button"
            className={styles.presetBtn}
            onClick={() => setAmount("2500")}
          >
            ₦2,500
          </Button>
          <Button
            type="button"
            className={styles.presetBtn}
            onClick={() => setAmount("5000")}
          >
            ₦5,000
          </Button>
          <Button
            type="button"
            className={styles.presetBtn}
            onClick={() => setAmount("10000")}
          >
            ₦10,000
          </Button>
        </div>
      </div>

      {(error || mutation.error) && (
        <ErrorMessage
          errorMessage={
            error ?? mutation.error?.message ?? "Something went wrong."
          }
        />
      )}

      <div className={styles.actions}>
        <Button
          type="button"
          onClick={handleTopupInitialize}
          loading={mutation.isPending}
          loadingText="Initializing payment..."
          disabled={mutation.isPending}
        >
          Continue to Payment
        </Button>
      </div>
    </section>
  );
}

type WalletTopupInitializationResponse = {
  message: string;
  data: {
    access_code: string;
    authorization_url: string;
    reference: string;
  };
};
