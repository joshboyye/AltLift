export const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(
  /\/$/,
  "",
);

export function getAuthHeaders() {
  const token =
    sessionStorage.getItem("altlift_token") ||
    localStorage.getItem("altlift_token");

  return token ? { Authorization: `Bearer ${token}` } : {};
}
