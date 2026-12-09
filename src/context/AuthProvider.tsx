import React, { useCallback, useEffect, useState } from "react";
import { AUTH_ERROR_EVENT } from "../constants/events";
import { STORAGE_KEYS, UserRole } from "../constants/auth";
import { apiFetch } from "../services/api";
import { AuthContext } from "./AuthContext";
import { useQueryClient } from "@tanstack/react-query";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem(STORAGE_KEYS.FARMXNAP_TOKEN),
  );
  const [userRole, setUserRole] = useState<UserRole | null>(
    () => localStorage.getItem(STORAGE_KEYS.FARMXNAP_USER_ROLE) as UserRole,
  );
  const [userId, setUserId] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.FARMXNAP_USER_ID),
  );
  const [profileId, setProfileId] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.FARMXNAP_PROFILE_ID),
  );

  const queryClient = useQueryClient();

  const login = ({
    token,
    userRole,
    userId,
    profileId,
  }: {
    token: string;
    userRole: UserRole;
    userId: string;
    profileId: string;
  }) => {
    // Defensive: Clear all cached data
    queryClient.clear();

    localStorage.setItem(STORAGE_KEYS.FARMXNAP_TOKEN, token);
    localStorage.setItem(STORAGE_KEYS.FARMXNAP_USER_ROLE, userRole);
    localStorage.setItem(STORAGE_KEYS.FARMXNAP_USER_ID, userId);
    localStorage.setItem(STORAGE_KEYS.FARMXNAP_PROFILE_ID, profileId);

    setToken(token);
    setUserRole(userRole);
    setUserId(userId);
    setProfileId(profileId);
  };

  /**
   * logout() is for when the user clicks Logout.
   * clearAuth() is for when we already know the user is no longer authenticated.
   */

  const clearAuth = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.FARMXNAP_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.FARMXNAP_USER_ROLE);
    localStorage.removeItem(STORAGE_KEYS.FARMXNAP_USER_ID);
    localStorage.removeItem(STORAGE_KEYS.FARMXNAP_PROFILE_ID);

    // Clear all cached data
    queryClient.clear();

    setToken(null);
    setUserRole(null);
    setUserId(null);
    setProfileId(null);
  }, [queryClient]);

  const logout = async () => {
    try {
      await apiFetch("/auth/logout", {
        method: "POST",
        requiresAuth: true,
      });
    } catch (error) {
      console.error(
        "Logout Error:",
        error instanceof Error ? error.message : "Failed to logout.",
      );
    } finally {
      clearAuth();
    }
  };

  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuth();
    };

    window.addEventListener(AUTH_ERROR_EVENT, handleUnauthorized);

    return () => {
      window.removeEventListener(AUTH_ERROR_EVENT, handleUnauthorized);
    };
  }, [clearAuth]);

  return (
    <AuthContext value={{ token, userRole, userId, profileId, logout, login }}>
      {children}
    </AuthContext>
  );
}
