import React, { lazy, Suspense, useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Switch,
  Redirect,
} from "react-router-dom";
import { CompatRouter, CompatRoute } from "react-router-dom-v5-compat";
import "./components/style.css";
import "@progress/kendo-theme-default/dist/all.css";
import "react-pro-sidebar/dist/css/styles.css";
import Layout from "./components/Layout";
import PublicRoute from "./routes/PublicRoute";
import PrivateRoute from "./routes/PrivateRoute";
// import socketio from 'socket.io-client';
import {
  SocketContext,
  socket,
  SocketProvider,
  OnlinesContext,
} from "./socket.js";
import { getResidents } from "./api-calls/data-api-calls";
import DeviceDetector from "device-detector-js";

import NonVRForestBathingRoutes from "./routes/NonVRForestBathing/routes.js";

import { COLORS } from "./core";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import "@progress/kendo-theme-default/dist/all.css";

import Private from "./Private";
import { PrivateDashboardRoute, PublicDashboardRoute } from "./AuthRoute";

import {
  SignUp,
  LogIn,
  SignUpStatus,
  ForgotPasswordSendEmail,
  ResetPassword as DashboardResetPassword,
  Home,
  Usage,
  //Profile,
  Users,
  User,
  Units,
  Unit,
  Newsletter,
  SuccessfullyActivated,
  SuccessfullyResetPassword,
  ActivateAccount,
  FamilyHome,
  FamilyChat,
  FamilyNewsletter,
  FamilyUsage,
  FamilyUser,
  UserInvite,
} from "./pages";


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
const UserProfile = lazy(() => import("./components/UserProfile"));
const ResidentProfile = lazy(() => import("./components/ResidentProfile"));
// const ChatNavigation = lazy(()=>import("./components/ChatNavigation"))
const RecordAudio = lazy(() => import("./components/RecordAudio"));
const SendMedia = lazy(() => import("./components/SendMedia"));
const ChatMenu = lazy(() => import("./components/ChatMenu"));
const DataDashboard = lazy(() => import("./components/DataDashboard"));
const Profile = lazy(() => import("./components/Profile"));
const UnitRegister = lazy(() => import("./components/UnitRegister"));
const InternalManagement = lazy(() =>
  import("./components/InternalManagement.js")
);

//wait for render
const renderLoader = () => (
  <div className="spinner-container">
    <div className="spinner-border" role="status">
      <span className="sr-only">Loading...</span>
    </div>
  </div>
);

const App = function () {
  const token = localStorage.getItem("token");
  // True if we are logged in
  const [isLoggedIn, setIsLoggedIn] = useState(
    token !== undefined && token !== null
  );
  const [isLoggedInNew, setIsLoggedInNew] = useState(
    token !== undefined && token !== null
  );
  // Resident list, used in ChatMenu, Profile, and DataDashboard
  const [residentList, setResidentList] = useState([]);
  // onlines
  const [onlines, setOnlines] = useState([]);
  // Selected resident to read the data, used in Profile and DataDashboard
  const [selectedResident, setSelectedResident] = useState({});
  const userId = localStorage.getItem("_id");
  const deviceDetector = new DeviceDetector();
  const userAgent = navigator.userAgent;
  const device = deviceDetector.parse(userAgent);

  // -- admin dashboard --
  // Usage Tab
  const [usageReports, setUsageReports] = useState([]);
  const [dailyStats, setDailyStats] = useState([
    {
      weekStartDate: 0,
      totalDistanceTravelledArray: [0, 0, 0, 0, 0, 0, 0],
    },
  ]);
  const [weeklyStats, setWeeklyStats] = useState([
    {
      monthStartDate: 0,
      totalDistanceTravelledArray: [0, 0, 0, 0],
    },
  ]);
  const [monthlyStats, setMonthlyStats] = useState([
    {
      yearStartDate: 0,
      totalDistanceTravelledArray: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  ]);
  const [quarterlyStats, setQuarterlyStats] = useState([]);
  const [favouriteVideosUserData, setFavouriteVideosUserData] = useState([
    {
      user_id: "123456",
      favouriteVideoName: "",
      timePlayed: 0,
    },
  ]);
  const [todayFavouriteVideosGraphData, setTodayFavouriteVideosGraphData] =
    useState([
      [
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
      ],
    ]);
  const [weekFavouriteVideosGraphData, setWeekFavouriteVideosGraphData] =
    useState([
      [
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
      ],
    ]);
  const [monthFavouriteVideosGraphData, setMonthFavouriteVideosGraphData] =
    useState([
      [
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
        {
          "favouriteVideoName": "",
          "timePlayed": 0,
          "startDate": 0,
        },
      ],
    ]);
  const [quarterFavouriteVideosGraphData, setQuarterFavouriteVideosGraphData] =
    useState([]);
  const usageState = [
    usageReports,
    setUsageReports,
    dailyStats,
    setDailyStats,
    weeklyStats,
    setWeeklyStats,
    monthlyStats,
    setMonthlyStats,
    quarterlyStats,
    setQuarterlyStats,
    favouriteVideosUserData,
    setFavouriteVideosUserData,
    todayFavouriteVideosGraphData,
    setTodayFavouriteVideosGraphData,
    weekFavouriteVideosGraphData,
    setWeekFavouriteVideosGraphData,
    monthFavouriteVideosGraphData,
    setMonthFavouriteVideosGraphData,
    quarterFavouriteVideosGraphData,
    setQuarterFavouriteVideosGraphData,
  ];

  // Home Tab
  const [todayInfo, setTodayInfo] = useState({
    users: 0,
    minutes: 0,
    pedals: 0,
    videos: 0,
  });
  const [orgInfo, setOrgInfo] = useState({
    users: 0,
    hours: 0,
    pedals: 0,
    videos: 0,
  });
  const homeState = [todayInfo, setTodayInfo, orgInfo, setOrgInfo];
  // Users tab
  const [usersList, setUsersList] = useState([]);
  // Units tab
  const [unitsList, setUnitsList] = useState([]);


  // -- end of admin dashboard --

  // Get the resident data, used in Profile, ChatMenu, DataDashboard
  useEffect(() => {
    console.log("device:", device);
    if (isLoggedIn) {
      getResidents(localStorage.getItem("user_type")).then((data) => {
        const lst = [];
        if (data.residentProfiles) {
          data.residentProfiles.forEach((resident) => {
            lst.push({
              id: resident.id,
              type: resident.user_type,
              username: resident.username,
              first_name: resident.first_name,
              last_name: resident.last_name,
              image: "/asset/resident.png",
            });
          });
        }
        if (data.unitDetails) {
          data.unitDetails.forEach((unit) => {
            lst.push({
              id: unit.id,
              type: "unit",
              image: "/asset/resident.png",
            });
          });
        }
        setResidentList(lst);
      });
    } else {
      setResidentList([]);
      setSelectedResident({});
    }
    socket.on("friends_online", (friends_online) => {
      console.log("friends_online", friends_online);
      friends_online.onlineContacts.forEach((f) => {
        try {
          addFriendOnline(f);
        } catch (e) {
          console.log(e);
        }
      });
    });
    socket.on("friend_login", (friend) => {
      try {
        console.log("friend login", friend);
        addFriendOnline(friend);
      } catch (e) {
        console.log(e);
      }
    });
    socket.on("friend_logoff", (friend) => {
      console.log("friend logoff", friend);
      try {
        removeFriendOnline(friend);
      } catch (e) {
        console.log(e);
      }
    });
    return () => socket.close();
  }, [isLoggedIn]);

  function addFriendOnline(friend) {
    let alreadyOnline = false;
    onlines.forEach((u) => {
      if (u.user_type && u.user_type == friend.user_type && u.id == friend.id) {
        alreadyOnline = true;
      }
      if (u.user_type && u.unit_type == friend.user_type && u.id == friend.id) {
        alreadyOnline = true;
      }
    });
    if (!alreadyOnline) {
      setOnlines([...onlines, friend]);
    }
    console.log(47, onlines);
  }

  function removeFriendOnline(friend) {
    let alreadyOnline = false;
    let copy = [...onlines];
    copy.forEach((u, i) => {
      if (u.user_type == friend.user_type && u.id == friend.id) {
        alreadyOnline = true;
        copy.splice(i, 1);
      }
    });
    setOnlines(copy);
    console.log(58, onlines);
  }

  const theme = React.useMemo(
    () =>
      createTheme({
        typography: {
          fontFamily: ["Open Sans", "sans-serif", "Raleway"].join(","),
          h1: {
            fontSize: 48,
            fontWeight: 700,
            "@media (max-width: 600px)": {
              fontSize: 32,
            },
          },
          h2: {
            fontSize: 32,
            fontWeight: 500,
            "@media (max-width: 600px)": {
              fontSize: 24,
            },
          },
          h3: {
            fontSize: 24,
            fontWeight: 600,
            "@media (max-width: 600px)": {
              fontSize: 18,
            },
          },
          h4: {
            fontSize: 18,
            fontWeight: 600,
            "@media (max-width: 600px)": {
              fontSize: 14,
            },
          },
          notification: {
            fontSize: 16,
            fontWeight: 400,
            color: COLORS.REPORT_TEXT_HIGHLIGHT_PURPLE,
            "@media (max-width: 600px)": {
              fontSize: 14,
            },
          },
          note: {
            fontSize: 12,
            fontWeight: 400,
            color: COLORS.UNSELECTED,
          },
          body1: {
            fontFamily: "Open Sans",
            fontStyle: "normal",
            fontWeight: "400",
            fontSize: "16px",
            lineHeight: "22px",
          },
          body2: {
            fontFamily: "Open Sans",
            fontStyle: "normal",
            fontWeight: "400",
            fontSize: "14px",
            lineHeight: "19px",
          },
          caption: {
            fontFamily: "Open Sans",
            fontStyle: "normal",
            fontWeight: "600",
            fontSize: "12px",
            lineHeight: "16px",
          },
          subtitle1: {
            fontWeight: 600,
          },
          checklistTitle: {
            fontFamily: "Open Sans",
            fontStyle: "normal",
            fontWeight: "700",
            fontSize: "32px",
            lineHeight: "44px",
          },
          checklistButton: {
            fontFamily: "Open Sans",
            fontStyle: "normal",
            fontWeight: "700",
            fontSize: "16px",
            lineHeight: "22px",
          },
        },
        components: {
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 20,
              },
            },
          },
          MuiAppBar: {
            styleOverrides: {
              root: {
                color: "#000",
              },
            },
          },
          MuiDatePicker: {
            styleOverrides: {
              root: {
                borderRadius: "15px",
              },
            },
          },
          MuiButton: {
            defaultProps: {
              disableElevation: true,
              variant: "contained",
            },
            styleOverrides: {
              root: {
                fontSize: 18,
                fontWeight: 700,
                borderRadius: 30,
                textTransform: "none",
                "@media (max-width: 600px)": {
                  fontSize: 16,
                },
              },
              sizeLarge: {
                fontSize: 20,
                "@media (max-width: 600px)": {
                  fontSize: 18,
                },
              },
            },
          },
          MuiButtonBase: {
            defaultProps: {
              disableRipple: true,
            },
          },
        },
        palette: {
          primary: {
            main: COLORS.BLUE,
            light: COLORS.BLUE_LIGHT,
            contrastText: "#FFF",
          },
          primaryReverse: {
            main: COLORS.WHITE,
            light: COLORS.BLUE,
            contrastText: COLORS.BLUE,
          },
          adminPrimary: {
            main: "#3B6F70",
            contrastText: "#FFF",
          },
          adminPrimaryReverse: {
            main: "#FFF",
            contrastText: "#000",
          },
          primaryNewDataPage: {
            main: COLORS.DARK_BLUE,
            light: COLORS.BLUE_LIGHT,
            contrastText: "#FFF",
          },
          secondary: {
            main: COLORS.RED,
          },
          tertiary: {
            main: COLORS.TRANSPARENT_LIGHT_GREEN,
            contrastText: "#474747",
          },
          quaternary: {
            main: COLORS.WHITE.replace,
            contrastText: "#474747",
          },
          noData: {
            main: COLORS.WHITE,
            contrastText: COLORS.CHARCOAL,
          },
          hydrationLevel1: {
            main: COLORS.HYDRATION.HYDRATION_LEVEL_1,
            contrastText: COLORS.CHARCOAL,
          },
          hydrationLevel2: {
            main: COLORS.HYDRATION.HYDRATION_LEVEL_2,
            contrastText: COLORS.CHARCOAL,
          },
          hydrationLevel3: {
            main: COLORS.HYDRATION.HYDRATION_LEVEL_3,
            contrastText: COLORS.WHITE,
          },
          hydrationLevel4: {
            main: COLORS.HYDRATION.HYDRATION_LEVEL_4,
            contrastText: COLORS.WHITE,
          },
          hydrationLevel5: {
            main: COLORS.HYDRATION.HYDRATION_LEVEL_5,
            contrastText: COLORS.WHITE,
          },
          hydrationLevel6: {
            main: COLORS.HYDRATION.HYDRATION_LEVEL_6,
            contrastText: COLORS.WHITE,
          },
          sleepLevel1: {
            main: COLORS.SLEEP.SLEEP_LEVEL_1,
            contrastText: COLORS.CHARCOAL,
          },
          sleepLevel2: {
            main: COLORS.SLEEP.SLEEP_LEVEL_2,
            contrastText: COLORS.WHITE,
          },
          sleepLevel3: {
            main: COLORS.SLEEP.SLEEP_LEVEL_3,
            contrastText: COLORS.WHITE,
          },
          sleepLevel4: {
            main: COLORS.SLEEP.SLEEP_LEVEL_4,
            contrastText: COLORS.WHITE,
          },
          exerciseLevel1: {
            main: COLORS.EXERCISE.EXERCISE_LEVEL_1,
            contrastText: COLORS.CHARCOAL,
          },
          exerciseLevel2: {
            main: COLORS.EXERCISE.EXERCISE_LEVEL_2,
            contrastText: COLORS.CHARCOAL,
          },
          exerciseLevel3: {
            main: COLORS.EXERCISE.EXERCISE_LEVEL_3,
            contrastText: COLORS.WHITE,
          },
          exerciseLevel4: {
            main: COLORS.EXERCISE.EXERCISE_LEVEL_4,
            contrastText: COLORS.WHITE,
          },
          exerciseLevel5: {
            main: COLORS.EXERCISE.EXERCISE_LEVEL_5,
            contrastText: COLORS.WHITE,
          },
          socialInteractionLevel1: {
            main: COLORS.SOCIALINTERACTION.SOCIALINTERACTION_LEVEL_1,
            contrastText: COLORS.CHARCOAL,
          },
          socialInteractionLevel2: {
            main: COLORS.SOCIALINTERACTION.SOCIALINTERACTION_LEVEL_2,
            contrastText: COLORS.CHARCOAL,
          },
          socialInteractionLevel3: {
            main: COLORS.SOCIALINTERACTION.SOCIALINTERACTION_LEVEL_3,
            contrastText: COLORS.WHITE,
          },
          socialInteractionLevel4: {
            main: COLORS.SOCIALINTERACTION.SOCIALINTERACTION_LEVEL_4,
            contrastText: COLORS.WHITE,
          },
          socialInteractionLevel5: {
            main: COLORS.SOCIALINTERACTION.SOCIALINTERACTION_LEVEL_5,
            contrastText: COLORS.WHITE,
          },
          energyLevel1: {
            main: COLORS.ENERGY.ENERGY_LEVEL_1,
            contrastText: COLORS.CHARCOAL,
          },
          energyLevel2: {
            main: COLORS.ENERGY.ENERGY_LEVEL_2,
            contrastText: COLORS.CHARCOAL,
          },
          energyLevel3: {
            main: COLORS.ENERGY.ENERGY_LEVEL_3,
            contrastText: COLORS.WHITE,
          },
          energyLevel4: {
            main: COLORS.ENERGY.ENERGY_LEVEL_4,
            contrastText: COLORS.WHITE,
          },
          energyLevel5: {
            main: COLORS.ENERGY.ENERGY_LEVEL_5,
            contrastText: COLORS.WHITE,
          },
        },
      }),
    []
  );
  const [notificationsCount, setNotificationsCount] = useState(5);

  return (
    <ThemeProvider theme={theme}>
      <div className="app-container">
        <SocketContext.Provider value={socket}>
          <OnlinesContext.Provider value={onlines}>
            <SocketProvider>
              <Router>
                <CompatRouter>
                  {/* <Navbar isLoggedIn={isLoggedIn} usertype={usertype}/> */}
                  <Suspense fallback={renderLoader()}>
                    {/* redirect to existing dashboard for now */}
                    <Route path="/" exact>
                      <Redirect to="/video-conferencing-call" />
                    </Route>

                    <Route path="/video-conferencing-call">
                      <Switch>
                        <PublicRoute
                          isLoggedIn={isLoggedIn}
                          path="/video-conferencing-call"
                          exact
                          render={(routeProps) => (
                            <Landing
                              {...{ setIsLoggedIn, device, ...routeProps }}
                            />
                          )}
                        />
                        <PrivateRoute
                          isLoggedIn={isLoggedIn}
                          path="/video-conferencing-call/resetPassword"
                          exact
                          component={ResetPassword}
                        />
                        <PublicRoute
                          isLoggedIn={isLoggedIn}
                          path="/video-conferencing-call/inviteAdmin"
                          exact
                          component={InviteAdmin}
                        />
                        <PublicRoute
                          isLoggedIn={isLoggedIn}
                          path="/video-conferencing-call/adminSignUp"
                          exact
                          component={AdminSignUp}
                        />
                        <PublicRoute
                          isLoggedIn={isLoggedIn}
                          path="/video-conferencing-call/register"
                          exact
                          component={Register}
                        />
                        <Route path="/video-conferencing-call/user">
                          <Layout
                            isLoggedIn={isLoggedIn}
                            title="Chat"
                            userId={userId}
                          >
                            <PrivateRoute
                              isLoggedIn={isLoggedIn}
                              path="/video-conferencing-call/user/:userId/chat/:recipientId"
                              exact
                              component={Chat}
                            />
                            <PrivateRoute
                              isLoggedIn={isLoggedIn}
                              path="/video-conferencing-call/user/:userId/chatMenu"
                              exact
                              render={(props) => (
                                <ChatMenu chatList={residentList} {...props} />
                              )}
                            />
                            <PrivateRoute
                              isLoggedIn={isLoggedIn}
                              path="/video-conferencing-call/user/:userId/chat/:recipientId/sendMediaImage"
                              exact
                              render={(props) => (
                                <SendMedia
                                  type={"image"}
                                  {...props}
                                ></SendMedia>
                              )}
                            />
                            <PrivateRoute
                              isLoggedIn={isLoggedIn}
                              path="/video-conferencing-call/user/:userId/chat/:recipientId/sendMediaVideo"
                              exact
                              render={(props) => (
                                <SendMedia
                                  type={"video"}
                                  {...props}
                                ></SendMedia>
                              )}
                            />
                            <PrivateRoute
                              isLoggedIn={isLoggedIn}
                              path="/video-conferencing-call/user/:userId/chat/:recipientId/recordAudio/"
                              exact
                              component={RecordAudio}
                            />
                            <PrivateRoute
                              isLoggedIn={isLoggedIn}
                              path="/video-conferencing-call/user/:userId/chat/:recipientId/sendMediaAudio"
                              exact
                              render={(props) => (
                                <SendMedia
                                  type={"audio"}
                                  {...props}
                                ></SendMedia>
                              )}
                            />
                          </Layout>
                        </Route>
                        <Route
                          path="/video-conferencing-call/:userId/chat/:recipientId/videoCall"
                          exact
                          render={(props) => <Call {...{ props }} />}
                        ></Route>

                        <Route path="/video-conferencing-call/dashboard">
                          <Layout
                            isLoggedIn={isLoggedIn}
                            title="Centivizer Dashboard"
                            userId={userId}
                          >
                            <PrivateRoute
                              isLoggedIn={isLoggedIn}
                              path="/video-conferencing-call/dashboard/data"
                              exact
                              render={(props) => (
                                <DataDashboard
                                  userInfo={selectedResident}
                                  residentList={residentList}
                                  {...props}
                                />
                              )}
                            />
                            <PrivateRoute
                              isLoggedIn={isLoggedIn}
                              path="/video-conferencing-call/dashboard/:userId/userProfile"
                              exact
                              component={UserProfile}
                            />
                            <PrivateRoute
                              isLoggedIn={isLoggedIn}
                              path="/video-conferencing-call/dashboard/:userId/residentProfile"
                              exact
                              component={ResidentProfile}
                            />
                            <PrivateRoute
                              isLoggedIn={isLoggedIn}
                              path="/video-conferencing-call/dashboard/profile"
                              exact
                              render={(props) => (
                                <Profile
                                  setSelectedResident={setSelectedResident}
                                  residentList={residentList}
                                  {...props}
                                />
                              )}
                            />
                            <PrivateRoute
                              isLoggedIn={isLoggedIn}
                              path="/video-conferencing-call/dashboard/unitRegister"
                              exact
                              component={UnitRegister}
                            />
                          </Layout>
                        </Route>
                      </Switch>
                    </Route>

                    {/* internal management routes */}
                    <Route
                      path="/InternalManagement"
                      component={InternalManagement}
                    />

                    {/* HAM routes */}
                    <PublicRoute path="/hamart" exact component={ham} />

                    {/* MIE242 routes */}
                    <PublicRoute path="/mie" exact component={mie242} />

                    {/* VR forest bathing routes */}
                    <PublicRoute path="/vr" exact component={vr} />

                    {/* non-VR forest bathing routes */}
                    <NonVRForestBathingRoutes />
                  </Suspense>


                  {/* new 2RaceWithMe dashboard routes */}
                  <Switch>
                    {/* <CompatRoute /> must be in a <Switch /> */}

                    {/* ------------------------ Register Login ------------------------ */}
                    <CompatRoute
                      path="/signup"
                      render={() => (
                        <PublicDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <SignUp />
                        </PublicDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      path="/login"
                      render={() => (
                        <PublicDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <LogIn setIsLoggedInNew={setIsLoggedInNew}/>
                        </PublicDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      /* Doesn't work */
                      path="/status"
                      render={() => (
                        <PublicDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <SignUpStatus />
                        </PublicDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      path="/forgotpassword"
                      render={() => (
                        <PublicDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <ForgotPasswordSendEmail />
                        </PublicDashboardRoute>
                      )}
                    />

                    {/* This page should only be accessible with a custom link sent to the user through email */}
                    <CompatRoute
                      path="/customresetpasswordlink"
                      render={() => (
                        <PublicDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <DashboardResetPassword />
                        </PublicDashboardRoute>
                      )}
                    />

                    <CompatRoute
                      path="/successfullyactivated"
                      render={() => (
                        <PublicDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <SuccessfullyActivated />
                        </PublicDashboardRoute>
                      )}
                    />

                    <CompatRoute
                      path="/successfullyresetpassword"
                      render={() => (
                        <PublicDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <SuccessfullyResetPassword />
                        </PublicDashboardRoute>
                      )}
                    />

                    <CompatRoute
                      path="/activateaccount"
                      render={() => (
                        <PublicDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <ActivateAccount />
                        </PublicDashboardRoute>
                      )}
                    />
                    {/* ------------------------ Family Dashboard ------------------------ */}
                    <CompatRoute
                      exact path="/family"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <FamilyHome notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      exact path="/family/users/:rfid"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <FamilyUser notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      exact path="/family/users"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <FamilyUsage notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      exact path="/family/chat"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <FamilyChat notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      exact path="/family/newsletter"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <FamilyNewsletter notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
                        </PrivateDashboardRoute>
                      )}
                    />
                    {/* ------------------------ Admin Dashboard ------------------------ */}
                    <CompatRoute
                      path="/home"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <Home isLoggedInNew={isLoggedInNew} notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} homeState={homeState} />
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      path="/usage"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <Usage notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} usageState={usageState} />
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      path="/users/:rfid/invite"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <UserInvite notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      path="/users/:rfid"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <User notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      path="/users"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <Users notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} usersList={usersList} setUsersList={setUsersList}/>
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      path="/units/:unitId"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <Unit notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      path="/units"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <Units notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} unitsList={unitsList} setUnitsList={setUnitsList}/>
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      path="/newsletter"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <Newsletter notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
                        </PrivateDashboardRoute>
                      )}
                    />
                    <CompatRoute
                      path="/*"
                      render={() => (
                        <PrivateDashboardRoute isLoggedInNew={isLoggedInNew}>
                          <Private />
                        </PrivateDashboardRoute>
                      )}
                    />

                  </Switch>
                </CompatRouter>
              </Router>
            </SocketProvider>
          </OnlinesContext.Provider>
        </SocketContext.Provider>
      </div>
    </ThemeProvider>
  );
};
export default App;
