import React, { lazy, Suspense, useState } from "react";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";
import "./components/style.css"
import 'bootstrap/dist/css/bootstrap.min.css';

//Import all components
import Navbar from "./components/Navbar";
const Landing = lazy(() => import("./components/Landing"));
const TextMessage = lazy(() => import("./components/TextMessage"));
const Login = lazy(() => import("./components/Login"));
const ResetPassword = lazy(() => import("./components/ResetPassword"));
const Register = lazy(() => import("./components/Register"));
const Imageupload = lazy(() => import("./components/Imageupload"));
const Chat = lazy(() => import("./components/Chat"));
const Fileupload = lazy(() => import("./components/Fileupload"))

//wait for render
const renderLoader = () => (
    <div className="spinner-container">
        <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
        </div>
    </div>
);


const App = function () {
    const [isLoggedIn, setIsLoggedIn] = useState(false)

    return (
    <div className="container">
        <Router>
            {/* <Navbar isLoggedIn={isLoggedIn} usertype={usertype}/> */}
            <Suspense fallback={renderLoader()}>
                <Switch>
                    <Route path="/" exact render={(routeProps) => <Landing {...{ setIsLoggedIn, ...routeProps }}/>} />
                    {/* <Route path="/text/" exact component={TextMessage} /> */}
                    {/* <Route path="/image/" exact component={Imageupload} /> */}
                    {/* <Route exact path='/Login' render={(routeProps) => <Login {...{ setIsLoggedIn, setUsertype, ...routeProps }} />} /> */}
                    <Route path="/ResetPassword" component={ResetPassword} />
                    <Route path="/Register" component={Register} />
                    {/* <Route path="/Fileupload" component={Fileupload} /> */}
                    <Route path="/Chat/" component={Chat} />
                </Switch>
            </Suspense>
        </Router>
    </div>
);
}
export default App;
