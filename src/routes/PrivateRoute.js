import { Redirect, Route } from "react-router";
import React from "react";


const PrivateRoute = ({ component: Component, ...restProps }) => {
  
  const isLoggedIn = localStorage.getItem("token");
  const userId = localStorage.getItem("_id");

  if (isLoggedIn && userId) {
    if (Component) {
      return <Route {...restProps} render={props => <Component {...props} />} />
    } else {
      return <Route {...restProps} />
    }
  } else {
    return (
      <Route {...restProps} render={props => <Redirect to={'/'} />} />
    )
  }
}

export default PrivateRoute;
