
import api from "./api";

export const login = async (email, password) => {
  const response = await api.post("/api/auth/login", {
    email,
    password,
  });

  const { accessToken, refreshToken } = response.data;

  // Decode JWT payload
  const payload = JSON.parse(
    atob(
      accessToken
        .split(".")[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/")
    )
  );

  // Extract user role
  const role =
    payload.role ||
    payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];

  // Store authentication details
  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("refreshToken", refreshToken);

  if (role) {
    localStorage.setItem("userRole", role);
  }

  return response.data;
};
