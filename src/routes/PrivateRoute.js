import { Redirect, Route } from "react-router";
import React from "react";


const PrivateRoute = ({ isLoggedIn, component: Component, ...restProps }) => {

  if (isLoggedIn) {
    if (Component) {
      return <Route {...restProps} render={props => <Component {...props} />} />
    } else {
      return <Route {...restProps} />
    }
  } else {
    localStorage.clear();
    return (
      <Route {...restProps} render={props => <Redirect to={'/'} />} />
    )
  }
}

export default PrivateRoute;
