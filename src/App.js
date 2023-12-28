import React, { lazy, Suspense, useState, useEffect } from "react";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";
import "./components/style.css"
import "@progress/kendo-theme-default/dist/all.css";
import 'react-pro-sidebar/dist/css/styles.css';
import Layout from "./components/Layout";
import PublicRoute from "./routes/PublicRoute";
import PrivateRoute from "./routes/PrivateRoute";
// import socketio from 'socket.io-client';
import {SocketContext, socket, SocketProvider, OnlinesContext} from './socket.js';
import { getResidents } from "./api-calls/data-api-calls";
import DeviceDetector from "device-detector-js";

import NonVRForestBathingRoutes from "./routes/NonVRForestBathing/routes.js";

//Import all components
const Landing = lazy(() => import("./components/Landing"));
const ResetPassword = lazy(() => import("./components/ResetPassword"));
const InviteAdmin = lazy(() => import("./components/InviteAdmin"));
const mie242 = lazy(() => import("./components/mie242"));
const vr = lazy(() => import("./components/vr"));
const ham = lazy(() => import("./components/ham"));
const AdminSignUp = lazy(() => import("./components/AdminSignUp"));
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
const UnitRegister = lazy(()=>import("./components/UnitRegister"));
const InternalManagement = lazy(()=>import("./components/InternalManagement.js"));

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
    // onlines
    const [onlines, setOnlines] = useState([]);
    // Selected resident to read the data, used in Profile and DataDashboard
    const [selectedResident, setSelectedResident] = useState({});
    const userId = localStorage.getItem('_id');
    const deviceDetector = new DeviceDetector();
    const userAgent = navigator.userAgent;
    const device = deviceDetector.parse(userAgent);
    
    // Get the resident data, used in Profile, ChatMenu, DataDashboard 
    useEffect(() => {
      console.log("device:", device)
      if (isLoggedIn) {
        getResidents(localStorage.getItem('user_type'))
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
        
      } else {
        setResidentList([]);
        setSelectedResident({});
      }
      socket.on('friends_online', (friends_online) => {
        console.log("friends_online", friends_online);
        friends_online.onlineContacts.forEach((f) => {
            try {
                addFriendOnline(f)
            } catch (e) {
                console.log(e)
            }
        })
      })
      socket.on('friend_login', (friend) => {
        try {
            console.log('friend login', friend)
            addFriendOnline(friend)
        } catch (e) {
            console.log(e)
        }
      })
      socket.on('friend_logoff', (friend) => {
          console.log('friend logoff', friend)
          try {
              removeFriendOnline(friend)
          } catch (e) {
              console.log(e)
          }
      })    
      return ()=>socket.close();
    }, [isLoggedIn])

    function addFriendOnline(friend){
      let alreadyOnline = false
      onlines.forEach((u)=>{
          if(u.user_type && u.user_type == friend.user_type && u.id==friend.id){
              alreadyOnline = true
          }
          if(u.user_type && u.unit_type == friend.user_type && u.id==friend.id){
              alreadyOnline = true
          }
      })
      if(!alreadyOnline){
        setOnlines([...onlines, friend])
      }
      console.log(47, onlines)
  }
  
  function removeFriendOnline(friend){
      let alreadyOnline = false
      let copy = [...onlines]
      copy.forEach((u,i)=>{
          if(u.user_type == friend.user_type && u.id==friend.id){
              alreadyOnline = true
              copy.splice(i,1)
          }
      })
      setOnlines(copy)
      console.log(58, onlines)
  }
    
  
    return (
    <div className='app-container'>
      <SocketContext.Provider value={socket}>
        <OnlinesContext.Provider value={onlines}>
        <SocketProvider> 
        <Router>
            {/* <Navbar isLoggedIn={isLoggedIn} usertype={usertype}/> */}
            <Suspense fallback={renderLoader()}>
              <Switch>
                <PublicRoute isLoggedIn={isLoggedIn} path="/" exact render={(routeProps) => <Landing {...{ setIsLoggedIn, device, ...routeProps }}/>} />
                <PrivateRoute isLoggedIn={isLoggedIn} path="/resetPassword" exact component={ResetPassword} />
                <PublicRoute isLoggedIn={isLoggedIn} path="/inviteAdmin" exact component={InviteAdmin} />
                <PublicRoute isLoggedIn={isLoggedIn} path="/adminSignUp" exact component={AdminSignUp} />
                <PublicRoute isLoggedIn={isLoggedIn} path="/register" exact component={Register} />
                <PublicRoute path="/mie" exact component={mie242} />
                <PublicRoute path="/vr" exact component={vr} />
                <PublicRoute path="/hamart" exact component={ham} />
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
                <Route path="/:userId/chat/:recipientId/videoCall" exact render={(props) => <Call {...{ props }}/>}></Route>
               
                <Route path="/dashboard">
                  <Layout isLoggedIn={isLoggedIn} title="Centivizer Dashboard" userId={userId}>
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/data" exact render={(props) => <DataDashboard userInfo={selectedResident} residentList={residentList} {...props} />} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/:userId/userProfile" exact component={UserProfile} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/:userId/residentProfile" exact component={ResidentProfile} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/profile" exact render={(props) => <Profile setSelectedResident={setSelectedResident} residentList={residentList} {...props} />} />
                    <PrivateRoute isLoggedIn={isLoggedIn} path="/dashboard/unitRegister" exact component={UnitRegister} />
                  </Layout>
                </Route> 
                <Route path="/InternalManagement" component={InternalManagement}></Route>
              </Switch>

              {/* non-VR forest bathing routes */}
              <NonVRForestBathingRoutes />
            </Suspense>
        </Router>
       </SocketProvider>
       </OnlinesContext.Provider>
       </SocketContext.Provider>
    </div>
);
}
export default App;

