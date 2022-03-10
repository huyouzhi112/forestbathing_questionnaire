import React, { lazy, Suspense, useState, useEffect } from "react";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";
import "./components/style.css"
import "@progress/kendo-theme-default/dist/all.css";
import 'react-pro-sidebar/dist/css/styles.css';
import Layout from "./components/Layout";
import PublicRoute from "./routes/PublicRoute";
import PrivateRoute from "./routes/PrivateRoute";
// import socketio from 'socket.io-client';
import {SocketContext, socket} from './socket.js';
import { getResidentsOfEPAU } from "./api-calls/data-api-calls";

//Import all components
const Landing = lazy(() => import("./components/Landing"));
const ResetPassword = lazy(() => import("./components/ResetPassword"));
const Register = lazy(() => import("./components/Register"));
const Chat = lazy(() => import("./components/Chat"));
const Call = lazy(() => import("./components/Call"));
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
    const token = localStorage.getItem('token')
    // True if we are logged in
    const [isLoggedIn, setIsLoggedIn] = useState(token !== undefined && token !== null);
    // Resident list, used in ChatMenu, Profile, and DataDashboard
    const [residentList, setResidentList] = useState([]);
    // Selected resident to read the data, used in Profile and DataDashboard
    const [selectedResident, setSelectedResident] = useState({});
    const userId = localStorage.getItem('_id');
    // Get the resident data, used in Profile, ChatMenu, DataDashboard 
    useEffect(() => {
      if (isLoggedIn) {
        getResidentsOfEPAU()
        .then(data => {
          const lst = [];
          if (data.residentProfiles) {
            data.residentProfiles.forEach(resident => {
              lst.push({
                id: resident.id,
                type: resident.user_type,
                username: resident.username,
                first_name: resident.first_name,
                last_name: resident.last_name,
                image: '/asset/resident.png'
              });
            });
          }
          if (data.unitDetails) {
            data.unitDetails.forEach(unit => {
              lst.push({
                id: unit.id,
                type: 'unit',
                image: '/asset/resident.png'
              });
            });
          }
          setResidentList(lst);
        })
        socket.on('connect', () => {
          console.log(socket)
          console.log(socket.id + " has connected")
        })
        socket.on('disconnected', () => {
            console.log(socket.id + " has disconnected")
        })
        socket.on('reconnect', () => {
            socket.emit('authentication', { token: localStorage.getItem('token') })
            console.log(socket.id + " has reconnected")
        })
        socket.on('connect_error', () => {
            console.log(socket.id + " has connect_error")
        })
        socket.on('connect_timeout	', () => {
            console.log(socket.id + " has connect_timeout")
        })
        socket.on('reconnect_attempt', () => {
            console.log(socket.id + " has reconnect_attempt")
        })
        socket.on('reconnect_error', () => {
            console.log(socket.id + " has reconnect_error")
        })
        checkSocketAuthenticated()
      } else {
        setResidentList([]);
        setSelectedResident({});
      }

      return ()=>socket.close();
    }, [isLoggedIn])

    function checkSocketAuthenticated(){
      if(socket.connected == false){
          console.log("Attempting token reconnection")
          socket.emit("authentication", {token:localStorage.getItem("token")})
          socket.connect()
          } else {
          setTimeout(checkSocketAuthenticated, 500)
    }
  }
  
    return (
    <div className='app-container'>
      <SocketContext.Provider value={socket}>
        <Router>
            {/* <Navbar isLoggedIn={isLoggedIn} usertype={usertype}/> */}
            <Suspense fallback={renderLoader()}>
              <Switch>
                <PublicRoute isLoggedIn={isLoggedIn} path="/" exact render={(routeProps) => <Landing {...{ setIsLoggedIn, ...routeProps }}/>} />
                <PrivateRoute isLoggedIn={isLoggedIn} path="/resetPassword" exact component={ResetPassword} />
                <PublicRoute isLoggedIn={isLoggedIn} path="/register" exact component={Register} />
                <Route path="/user">
                  <Layout isLoggedIn={isLoggedIn} title="Chat" userId={userId}>
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chat/:recipientId" exact component={Chat} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chatMenu" exact render={(props) => <ChatMenu chatList={residentList} {...props} />} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chat/:recipientId/sendMediaImage" exact render={(props) => <SendMedia type={"image"} {...props}></SendMedia>} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chat/:recipientId/sendMediaVideo" exact render={(props) => <SendMedia type={"video"} {...props}></SendMedia>} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chat/:recipientId/recordAudio/" exact component={RecordAudio} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/user/:userId/chat/:recipientId/sendMediaAudio" exact render={(props) => <SendMedia type={"audio"} {...props}></SendMedia>} />
                  </Layout>  
                </Route>        
                <Route path="/:userId/chat/:residentId/videoCall" exact render={(props) => <Call {...{ socket, ...props }}/>}></Route>
                <Route path="/dashboard">
                  <Layout isLoggedIn={isLoggedIn} title="Centivizer Dashboard" userId={userId}>
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/data" exact render={(props) => <DataDashboard userInfo={selectedResident} residentList={residentList} {...props} />} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/:userId/userProfile" exact component={UserProfile} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/:userId/residentProfile" exact component={ResidentProfile} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/profile" exact render={(props) => <Profile setSelectedResident={setSelectedResident} residentList={residentList} {...props} />} />
                  </Layout>
                </Route> 
              </Switch>
            </Suspense>
        </Router>
      </SocketContext.Provider>
    </div>
);
}
export default App;
