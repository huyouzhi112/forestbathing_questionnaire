import React, {useState, useEffect} from "react";
import { Navigate } from "react-router-dom-v5-compat";

// const localStorageToken = localStorage.getItem("token");
// console.log('LocalStorage Token:', localStorageToken);

// let cookieToken;
// const cookies = document.cookie.split(";");
// for (let cookie of cookies) {
//   cookie = cookie.trim();
//   if (cookie.startsWith("__TOKEN=")) {
//     cookieToken = decodeURIComponent(cookie.substring("__TOKEN=".length));
//     break;
//   }
// }
// console.log('Cookie Token:', cookieToken);

// // the same JWT token must exist in both local storage and in a cookie
// const isLoggedIn = localStorageToken && localStorageToken === cookieToken;

export function PublicDashboardRoute({ isLoggedInNew, children }) {
  if(isLoggedInNew){
    const userType = localStorage.getItem("user_type");
    if(userType === "admin" || userType === "EPAU"){
      return <Navigate to="/home" />;
    }
    else if(userType === "family"){
      return <Navigate to="/family" />;
    }
    return <Navigate to="/home" />;
  }else{
    return children;
  }
}

export function PrivateDashboardRoute({ isLoggedInNew, children }) {
  // const userType = localStorage.getItem("user_type");
  if(!isLoggedInNew){
    return <Navigate to="/login" />;
  } else{
    return children;
  }
}
