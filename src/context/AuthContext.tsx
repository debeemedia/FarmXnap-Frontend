import { createContext } from "react";
import type { UserRole } from "../constants/auth";

interface AuthContextType {
  token: string | null;
  userRole: UserRole | null;
  userId: string | null;
  profileId: string | null;
  logout: () => void;
  login: (LoginPayload: {
    token: string;
    userRole: UserRole;
    userId: string;
    profileId: string;
  }) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
