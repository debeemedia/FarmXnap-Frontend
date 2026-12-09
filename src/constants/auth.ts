export const STORAGE_KEYS = {
  FARMXNAP_TOKEN: "farmxnap_token",
  FARMXNAP_USER_ROLE: "farmxnap_user_role",
  FARMXNAP_USER_ID: "farmxnap_user_id",
  FARMXNAP_PROFILE_ID: "farmxnap_profile_id",
} as const;

export const LoginStep = {
  REQUEST: "REQUEST",
  VERIFY: "VERIFY",
} as const;

export type LoginStep = (typeof LoginStep)[keyof typeof LoginStep];

// User Roles matching the Backend Schema
export const UserRole = {
  FARMER: "farmer",
  AGRODEALER: "agrodealer",
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const RegistrationStep = {
  PROFILE: "PROFILE",
  TRANSACTION_PIN: "TRANSACTION_PIN",
} as const;

export type RegistrationStep =
  (typeof RegistrationStep)[keyof typeof RegistrationStep];
