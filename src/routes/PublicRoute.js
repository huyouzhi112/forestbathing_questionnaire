import { Redirect, Route } from "react-router";
import React from "react";


const PublicRoute = ({ component: Component, ...restProps }) => {

  const isLoggedIn = localStorage.getItem("token")
  const userId = localStorage.getItem("_id");

  if (isLoggedIn && userId) {
    return (
      <Route {...restProps} render={props => <Redirect to={`/user/${userId}/chatMenu`} />} />
    )
  } else {
    if (Component) {
      return <Route {...restProps} render={props => <Component {...props} />} />
    } else {
      return <Route {...restProps} />
    }
  }
}

export default PublicRoute;