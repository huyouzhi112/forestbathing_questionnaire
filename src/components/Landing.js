import React from "react";
import Login from "./Login"

const Landing = (props) => (
    <div className="landing-container">
        <img
            alt=""
            src="/asset/centivizer_logo.png"
            className="landing-logo"
        />
        <div className="title">Centivizer</div>
        <div className="introduction">2RaceWithMe Chat</div>
        <Login setIsLoggedIn={props.setIsLoggedIn} device={props.device} history={props.history}></Login>
    </div>
);

export default Landing;
