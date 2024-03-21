import React from "react";
import { Navigate } from "react-router-dom-v5-compat";

const localStorageToken = localStorage.getItem("token");
let cookieToken;
const cookies = document.cookie.split(";");
for (let cookie of cookies) {
  cookie = cookie.trim();
  if (cookie.startsWith("__TOKEN=")) {
    cookieToken = decodeURIComponent(cookie.substring("__TOKEN=".length));
    break;
  }
}

// the same JWT token must exist in both local storage and in a cookie
const isLoggedIn = localStorageToken && localStorageToken === cookieToken;

export function PrivateDashboardRoute({ children }) {
  return isLoggedIn ? children : <Navigate to="/login" />;
}

export function PublicDashboardRoute({ children }) {
  return !isLoggedIn ? children : <Navigate to="/" />;
}
