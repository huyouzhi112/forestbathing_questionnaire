import React, { useContext, useEffect } from "react";
import { Route, useHistory } from "react-router-dom";
import { Context, ConfigContext } from "../../contexts/NonVRForestBathing/ConfigContext.js";

import Welcome from "../../components/NonVRForestBathing/Welcome";
import Main from "../../components/NonVRForestBathing/Main";
import Save from "../../components/NonVRForestBathing/Save";
import NewConfirm from "../../components/NonVRForestBathing/NewConfirm";
import CP1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint1/Begin";
import CP1Ins1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint1/ins1";
import CP1Ins2 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint1/ins2";
import CP1Quiz1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint1/quiz1";
import CP1Quiz2 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint1/quiz2";
import CP2 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint2/Begin";
import CP2Ins1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint2/ins1";
import CP2Ins2 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint2/ins2";
import CP2Ins3 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint2/ins3";
import CP2Quiz1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint2/quiz1";
import CP3 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint3/Begin";
import CP3Ins1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint3/ins1";
import CP3Ins2 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint3/ins2";
import CP3Ins3 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint3/ins3";
import CP3Quiz1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint3/quiz1";
import CP3Quiz2 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint3/quiz2";
import CP4 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint4/Begin";
import CP4Ins1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint4/ins1";
import CP5 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint5/Begin";
import CP5Ins1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint5/ins1";
import CP5Ins2 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint5/ins2";
import CP5Ins3 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint5/ins3";
import CP5Ins4 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint5/ins4";
import CP5Quiz1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint5/quiz1";
import CP5Quiz2 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint5/quiz2";
import CP6 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint6/Begin";
import CP6Ins1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint6/ins1";
import CP7 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint7/Begin";
import CP7Ins1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint7/ins1";
import CP7Ins2 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint7/ins2";
import CP7Quiz1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint7/quiz1";
import CP8 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint8/Begin";
import CP8Ins1 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint8/ins1";
import CP8Ins2 from "../../components/NonVRForestBathing/CheckPoints/CheckPoint8/ins2";
import CP8Ref from "../../components/NonVRForestBathing/CheckPoints/CheckPoint8/reflection";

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
