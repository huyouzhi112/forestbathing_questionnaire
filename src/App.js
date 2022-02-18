import React, { lazy, Suspense, useState } from "react";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";
import "./components/style.css"

//Import all components
const Landing = lazy(() => import("./components/Landing"));
const ResetPassword = lazy(() => import("./components/ResetPassword"));
const Register = lazy(() => import("./components/Register"));
const Chat = lazy(() => import("./components/Chat"));
const UserProfile = lazy(()=>import("./components/UserProfile"))
const ResidentProfile = lazy(()=>import("./components/ResidentProfile"))
const ChatNavigation = lazy(()=>import("./components/ChatNavigation"))
const RecordAudio = lazy(()=>import("./components/RecordAudio"))
const SendMedia = lazy(()=>import("./components/SendMedia"))
const ChatMenu = lazy(() => import("./components/ChatMenu"));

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
    <div className='app-container'>
        <Router>
            {/* <Navbar isLoggedIn={isLoggedIn} usertype={usertype}/> */}
            <Suspense fallback={renderLoader()}>
                <Switch>
                    <Route path="/" exact render={(routeProps) => <Landing {...{ setIsLoggedIn, ...routeProps }}/>} />
                    <Route path="/resetPassword" exact component={ResetPassword} />
                    <Route path="/register" exact component={Register} />
                    <Route path="/user/:userId/userProfile" exact component={UserProfile} />
                    <Route path="/user/:userId/residentProfile" exact component={ResidentProfile} />
                    <Route path="/user/:userId/chatMenu" exact component={ChatMenu} />
                    <Route path="/user/:userId/chat/:recipientId" exact component={Chat} />
                    <Route path="/user/:userId/chat/:recipientId/sendMediaImage" exact render={(props) => <SendMedia type={"image"} {...props}></SendMedia>} />
                    <Route path="/user/:userId/chat/:recipientId/sendMediaVideo" exact render={(props) => <SendMedia type={"video"} {...props}></SendMedia>} />
                    <Route path="/user/:userId/chat/:recipientId/recordAudio/" exact component={RecordAudio} />
                    <Route path="/user/:userId/chat/:recipientId/sendMediaAudio" exact render={(props) => <SendMedia type={"audio"} {...props}></SendMedia>} />
                </Switch>
            </Suspense>
        </Router>
    </div>
);
}
export default App;
