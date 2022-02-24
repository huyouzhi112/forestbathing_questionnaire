import React, { lazy, Suspense, useState } from "react";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";
import "./components/style.css"
import "@progress/kendo-theme-default/dist/all.css";
import 'react-pro-sidebar/dist/css/styles.css';
import Layout from "./components/Layout";
import PublicRoute from "./routes/PublicRoute";
import PrivateRoute from "./routes/PrivateRoute";

//Import all components
const Landing = lazy(() => import("./components/Landing"));
const ResetPassword = lazy(() => import("./components/ResetPassword"));
const Register = lazy(() => import("./components/Register"));
const Chat = lazy(() => import("./components/Chat"));
const UserProfile = lazy(()=>import("./components/UserProfile"))
const ResidentProfile = lazy(()=>import("./components/ResidentProfile"))
// const ChatNavigation = lazy(()=>import("./components/ChatNavigation"))
const RecordAudio = lazy(()=>import("./components/RecordAudio"))
const SendMedia = lazy(()=>import("./components/SendMedia"))
const ChatMenu = lazy(() => import("./components/ChatMenu"));
const DataDashboard = lazy(() => import("./components/DataDashboard"));
const Profile = lazy(()=>import("./components/Profile"));

//wait for render
const renderLoader = () => (
    <div className="spinner-container">
        <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
        </div>
    </div>
);


const App = function () {
    const [isLoggedIn, setIsLoggedIn] = useState(localStorage.getItem('token'));
    const userId = localStorage.getItem('_id');

    return (
    <div className='app-container'>
        <Router>
            {/* <Navbar isLoggedIn={isLoggedIn} usertype={usertype}/> */}
            <Suspense fallback={renderLoader()}>
              <Switch>
                <PublicRoute isLoggedIn={isLoggedIn} path="/" exact render={(routeProps) => <Landing {...{ setIsLoggedIn, ...routeProps }}/>} />
                <PrivateRoute isLoggedIn={isLoggedIn} path="/resetPassword" exact component={ResetPassword} />
                <PublicRoute isLoggedIn={isLoggedIn} path="/register" exact component={Register} />
                <Route path="/user">
                  <Layout isLoggedIn={isLoggedIn} title="Chat" userId={userId}>
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chat/:residentId" exact component={Chat} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chatMenu" exact component={ChatMenu} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chat/:residentId/sendMediaImage" exact render={(props) => <SendMedia type={"image"} {...props}></SendMedia>} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chat/:residentId/sendMediaVideo" exact render={(props) => <SendMedia type={"video"} {...props}></SendMedia>} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chat/:residentId/recordAudio/" exact component={RecordAudio} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chat/:residentId/sendMediaAudio" exact render={(props) => <SendMedia type={"audio"} {...props}></SendMedia>} />
                  </Layout>          
                </Route>
                <Route path="/dashboard">
                  <Layout isLoggedIn={isLoggedIn} title="Centivizer Dashboard" userId={userId}>
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/data" exact render={(props) => <DataDashboard {...props} />} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/:userId/userProfile" exact component={UserProfile} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/:userId/residentProfile" exact component={ResidentProfile} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/profile" exact component={Profile} />
                  </Layout>
                </Route> 
              </Switch>
            </Suspense>
        </Router>
    </div>
);
}
export default App;
