import { Redirect, Route } from "react-router";
import React from "react";
import { useLocation } from "react-router-dom";
import { clearStorage } from "../api-calls/api-helper";

const useQuery = () => {
  return new URLSearchParams(useLocation().search);
}


const PrivateRoute = ({ isLoggedIn, component: Component, ...restProps }) => {
  const query = useQuery();

  if (isLoggedIn) {
    if (Component) {
      return <Route {...restProps} render={props => <Component {...props} />} />
    } else {
      return <Route {...restProps} />
    }
  } else {
    // If we have token then save it into the local storage
    if (window.location.href.includes('/dashboard/profile?token') && query.get('token')) {
      localStorage.setItem("__CLAIM_RESIDENT_TOKEN", query.get('token'))
    }

    clearStorage();

    return (
      <Route {...restProps} render={props => <Redirect to={'/'} />} />
    )
  }
}

export default PrivateRoute;
