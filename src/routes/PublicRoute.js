import { Redirect, Route } from "react-router";
import React from "react";


const PublicRoute = ({ isLoggedIn, component: Component, ...restProps }) => {
  
  if (isLoggedIn) {
    return (
      <Route {...restProps} render={props => <Redirect to={`/user/${localStorage.getItem('_id')}/chatMenu`} />} />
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