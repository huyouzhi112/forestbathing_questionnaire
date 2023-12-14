import React, { lazy, useContext, useEffect } from "react";
import { Route, useHistory } from "react-router-dom";
import { Context, ConfigContext } from "../../contexts/NonVRForestBathing/ConfigContext.js";

const Welcome = lazy(() => import("../../components/NonVRForestBathing/Welcome"));
const Main = lazy(() => import("../../components/NonVRForestBathing/Main"));
const Save = lazy(() => import("../../components/NonVRForestBathing/Save"));
const NewConfirm = lazy(() => import("../../components/NonVRForestBathing/NewConfirm"));
const CP1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint1/Begin"));
const CP1Ins1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint1/ins1"));
const CP1Ins2 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint1/ins2"));
const CP1Quiz1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint1/quiz1"));
const CP1Quiz2 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint1/quiz2"));
const CP2 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint2/Begin"));
const CP2Ins1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint2/ins1"));
const CP2Ins2 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint2/ins2"));
const CP2Ins3 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint2/ins3"));
const CP2Quiz1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint2/quiz1"));
const CP3 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint3/Begin"));
const CP3Ins1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint3/ins1"));
const CP3Ins2 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint3/ins2"));
const CP3Ins3 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint3/ins3"));
const CP3Quiz1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint3/quiz1"));
const CP3Quiz2 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint3/quiz2"));
const CP4 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint4/Begin"));
const CP4Ins1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint4/ins1"));
const CP5 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint5/Begin"));
const CP5Ins1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint5/ins1"));
const CP5Ins2 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint5/ins2"));
const CP5Ins3 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint5/ins3"));
const CP5Ins4 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint5/ins4"));
const CP5Quiz1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint5/quiz1"));
const CP5Quiz2 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint5/quiz2"));
const CP6 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint6/Begin"));
const CP6Ins1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint6/ins1"));
const CP7 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint7/Begin"));
const CP7Ins1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint7/ins1"));
const CP7Ins2 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint7/ins2"));
const CP7Quiz1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint7/quiz1"));
const CP8 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint8/Begin"));
const CP8Ins1 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint8/ins1"));
const CP8Ins2 = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint8/ins2"));
const CP8Ref = lazy(() => import("../../components/NonVRForestBathing/CheckPoints/CheckPoint8/reflection"));

function PublicRoute({ title, ...props }) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    // disable bootstrap stylesheets on non-VR forest bathing routes
    document.querySelector('link[href*="bootstrap"]').disabled = true;
    return () => {
      document.querySelector('link[href*="bootstrap"]').disabled = false;
    };
  }, []);

  return <Route {...props} />;
}

function PrivateRoute({ title, ...props }) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    // disable bootstrap stylesheets on non-VR forest bathing routes
    document.querySelector('link[href*="bootstrap"]').disabled = true;
    return () => {
      document.querySelector('link[href*="bootstrap"]').disabled = false;
    };
  }, []);

  const { state: { partNum } } = useContext(Context);
  const history = useHistory();

  if (!partNum) {
    history.replace("/NonVRForestbathing/Welcome");
    return null;
  }

  return <Route {...props} />;
}

export default function NonVRForestBathingRoutes() {
  return (
    <ConfigContext>
      <Route path="/NonVRForestbathing">
        <PublicRoute path="/NonVRForestbathing/Welcome" exact component={Welcome} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/" exact component={Main} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/Save/:cp" exact component={Save} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/NewConfirm" exact component={NewConfirm} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint1" exact component={CP1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint1/ins1" exact component={CP1Ins1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint1/ins2" exact component={CP1Ins2} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint1/quiz1" exact component={CP1Quiz1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint1/quiz2" exact component={CP1Quiz2} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint2" exact component={CP2} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint2/ins1" exact component={CP2Ins1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint2/ins2" exact component={CP2Ins2} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint2/ins3" exact component={CP2Ins3} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint2/quiz1" exact component={CP2Quiz1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint3" exact component={CP3} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint3/ins1" exact component={CP3Ins1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint3/ins2" exact component={CP3Ins2} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint3/ins3" exact component={CP3Ins3} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint3/quiz1" exact component={CP3Quiz1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint3/quiz2" exact component={CP3Quiz2} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint4" exact component={CP4} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint4/ins1" exact component={CP4Ins1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint5" exact component={CP5} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint5/ins1" exact component={CP5Ins1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint5/ins2" exact component={CP5Ins2} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint5/ins3" exact component={CP5Ins3} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint5/ins4" exact component={CP5Ins4} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint5/quiz1" exact component={CP5Quiz1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint5/quiz2" exact component={CP5Quiz2} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint6" exact component={CP6} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint6/ins1" exact component={CP6Ins1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint7" exact component={CP7} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint7/ins1" exact component={CP7Ins1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint7/ins2" exact component={CP7Ins2} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint7/quiz1" exact component={CP7Quiz1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint8" exact component={CP8} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint8/ins1" exact component={CP8Ins1} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint8/ins2" exact component={CP8Ins2} title="Non-VR Forest Bathing" />
        <PrivateRoute path="/NonVRForestbathing/CheckPoint8/reflection" exact component={CP8Ref} title="Non-VR Forest Bathing" />
      </Route>
    </ConfigContext>
  );
}
