import { Redirect, Route } from "react-router";
import React from "react";
import { useLocation } from "react-router-dom";
import { clearStorage } from "../api-calls/api-helper";

const useQuery = () => {
  return new URLSearchParams(useLocation().search);
}


const PrivateRoute = ({ isLoggedIn, userTypes, component: Component, ...restProps }) => {
  const query = useQuery();

  if (isLoggedIn) {

    // If the userTypes does not include the current login user type, then redirect to the home page
    // But if may cause an infinite loop the link is not the home page as well 
    // And only valid if we pass in the userTypes
    if (userTypes && !userTypes.includes(localStorage.getItem('user_type')) && !window.location.href.includes('/video-conferencing-call/dashboard/profile')) {
      return <Route {...restProps} render={props => <Redirect to={'/video-conferencing-call/dashboard/profile'} />} />
    } else if (localStorage.getItem('user_type') != 'EPAU' && window.location.href.includes('/video-conferencing-call/dashboard/profile?token')) {
      // it's only for EPAU
      localStorage.removeItem('__CLAIM_RESIDENT_TOKEN');
      return <Route {...restProps} render={props => <Redirect to={'/video-conferencing-call/dashboard/profile'} />} />
    }

    if (Component) {
      return <Route {...restProps} render={props => <Component {...props} />} />
    } else {
      return <Route {...restProps} />
    }
  } else {
    // If we have token then save it into the local storage
    if (window.location.href.includes('/video-conferencing-call/dashboard/profile?token') && query.get('token')) {
      localStorage.setItem("__CLAIM_RESIDENT_TOKEN", query.get('token'))
    }

    clearStorage();

    return (
      <Route {...restProps} render={props => <Redirect to={'/video-conferencing-call'} />} />
    )
  }
}

export default PrivateRoute;
