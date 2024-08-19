import React, {useState, useEffect} from "react";
import { Navigate } from "react-router-dom-v5-compat";

const localStorageToken = localStorage.getItem("token");
console.log('LocalStorage Token:', localStorageToken);

let cookieToken;
const cookies = document.cookie.split(";");
for (let cookie of cookies) {
  cookie = cookie.trim();
  if (cookie.startsWith("__TOKEN=")) {
    cookieToken = decodeURIComponent(cookie.substring("__TOKEN=".length));
    break;
  }
}
console.log('Cookie Token:', cookieToken);

// the same JWT token must exist in both local storage and in a cookie
const isLoggedIn = localStorageToken && localStorageToken === cookieToken;

export function PrivateDashboardRoute({ children }) {
  return isLoggedIn ? children : <Navigate to="/login" />;
}

export function PublicDashboardRoute({ children }) {
  const userType = localStorage.getItem("user_type");
  // const [isLoggedIn, setIsLoggedIn] = useState(null);
  // const [userType, setUserType] = useState(null);
  // useEffect(() => {
  //   const localStorageToken = localStorage.getItem("token");
  //   let cookieToken = null;
  //   const cookies = document.cookie.split(";");
  //   for (let cookie of cookies) {
  //     cookie = cookie.trim();
  //     if (cookie.startsWith("__TOKEN=")) {
  //       cookieToken = decodeURIComponent(cookie.substring("__TOKEN=".length));
  //       break;
  //     }
  //   }
  //   const loggedIn = localStorageToken && localStorageToken === cookieToken;
  //   setIsLoggedIn(loggedIn);

  //   const storedUserType = localStorage.getItem("user_type");
  //   setUserType(storedUserType);
  // }, []);
  // console.log("isLoggedIn:", isLoggedIn);
  // console.log("local token:", localStorageToken);
  // console.log("cookie token:", cookieToken);
  if(!isLoggedIn){
    return children;
  } else if(userType === "admin" || userType === "EPAU"){
    return <Navigate to="/home" />;
  }
  else if(user_type === "family"){
    return <Navigate to="/family" />;
  }
}
