import type { UserProfile } from "../types/auth";

export function getStoredUser(): UserProfile | null {
  const rawUser = localStorage.getItem("user");
  const token = localStorage.getItem("access_token");

  if (!rawUser || !token) {
    return null;
  }

  try {
    return JSON.parse(rawUser) as UserProfile;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  localStorage.removeItem("access_token");
  localStorage.removeItem("user");
}
