import { useQuery } from "@tanstack/react-query";
import styles from "./FarmerProfile.module.css";
import { useAuth } from "../../hooks/useAuth";
import { QUERY_KEYS } from "../../constants/queryKeys";
import { apiFetch, is4xxApiError } from "../../services/api";
import { ErrorMessage } from "../../components/ErrorMessage";
import { LogoutButton } from "../../components/layouts/LayoutControls";

type FarmerProfileData = {
  id: string;
  user_id: string;
  full_name: string;
  state: string;
  lga: string;
  address: string;
  primary_crop: string;
  bvn: string | null;
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_name: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
};

type ShowFarmerProfileResponse = {
  data: {
    id: string;
    role: string;
    phone_number: string;
    farmerProfile: FarmerProfileData;
  };
};

export function FarmerProfile() {
  const { userId, profileId } = useAuth();

  const { data, error, isPending } = useQuery({
    queryKey: [QUERY_KEYS.FARMER_PROFILE, userId, profileId],
    queryFn: () =>
      apiFetch<ShowFarmerProfileResponse>(
        `/users/${userId}/farmer_profiles/${profileId}`,
        { method: "GET", requiresAuth: true },
      ),
    enabled: Boolean(userId && profileId),
    retry: (failureCount, error) => {
      if (is4xxApiError(error)) {
        return false;
      }
      return failureCount < 3;
    },
  });

  const account = data?.data;
  const profile = account?.farmerProfile;

  return (
    <section className={styles.container} aria-label="Farmer profile">
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Profile</h2>
          <p className={styles.subtitle}>
            Your personal, farm, and payout details
          </p>
        </div>

        {profile && (
          <span
            className={`${styles.badge} ${
              profile.is_verified
                ? styles.badgeVerified
                : styles.badgeUnverified
            }`}
          >
            {profile.is_verified ? "Verified Farmer" : "Unverified"}
          </span>
        )}
      </header>

      {error && <ErrorMessage errorMessage={error.message} />}

      <div className={styles.card}>
        <h3 className={styles.sectionTitle}>Personal &amp; Farm Details</h3>

        <div className={styles.grid}>
          <div className={styles.field}>
            <span className={styles.fieldLabel}>Full name</span>
            <span className={styles.fieldValue}>
              {isPending ? "..." : profile?.full_name || "N/A"}
            </span>
          </div>

          <div className={styles.field}>
            <span className={styles.fieldLabel}>Phone number</span>
            <span className={styles.fieldValue}>
              {isPending ? "..." : account?.phone_number || "N/A"}
            </span>
          </div>

          <div className={styles.field}>
            <span className={styles.fieldLabel}>Primary crop</span>
            <span className={styles.fieldValue}>
              {isPending ? "..." : profile?.primary_crop || "N/A"}
            </span>
          </div>

          <div className={styles.field}>
            <span className={styles.fieldLabel}>State / LGA</span>
            <span className={styles.fieldValue}>
              {isPending
                ? "..."
                : profile
                  ? `${profile.state}, ${profile.lga}`
                  : "N/A"}
            </span>
          </div>

          <div className={`${styles.field} ${styles.fieldFull}`}>
            <span className={styles.fieldLabel}>Address</span>
            <span className={styles.fieldValue}>
              {isPending ? "..." : profile?.address || "N/A"}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <h3 className={styles.sectionTitle}>Verification &amp; Bank Details</h3>

        <div className={styles.grid}>
          <div className={styles.field}>
            <span className={styles.fieldLabel}>BVN</span>
            <span className={styles.fieldValueMuted}>
              {isPending ? "..." : profile?.bvn || "Not provided"}
            </span>
          </div>

          <div className={styles.field}>
            <span className={styles.fieldLabel}>Bank name</span>
            <span className={styles.fieldValueMuted}>
              {isPending ? "..." : profile?.bank_name || "Not provided"}
            </span>
          </div>

          <div className={styles.field}>
            <span className={styles.fieldLabel}>Account number</span>
            <span className={styles.fieldValueMuted}>
              {isPending
                ? "..."
                : profile?.bank_account_number || "Not provided"}
            </span>
          </div>

          <div className={styles.field}>
            <span className={styles.fieldLabel}>Account name</span>
            <span className={styles.fieldValueMuted}>
              {isPending ? "..." : profile?.bank_account_name || "Not provided"}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.mobileLogoutSection}>
        <LogoutButton className={styles.mobileLogoutBtn} />
      </div>
    </section>
  );
}
