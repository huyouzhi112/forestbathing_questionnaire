import React, {useState, useRef, useEffect} from 'react'
import { Route, Switch } from "react-router-dom"
import InternalNavbar from "./InternalNavbar"
import AddLocation from "./InternalPages/AddLocation"
import EditLocation from "./InternalPages/EditLocation"
import AddLTCAdmin from "./InternalPages/AddLTCAdmin"
import EditLTCAdmin from "./InternalPages/EditLTCAdmin"
import AddUnit from "./InternalPages/AddUnit"
import EditUnit from "./InternalPages/EditUnit"
import AddInternalAdmin from "./InternalPages/AddInternalAdmin"
import EditInternalAdmin from "./InternalPages/EditInternalAdmin"
import AddReportTask from './InternalPages/AddReportTask'
import EditReportTask from './InternalPages/EditReportTask'
import AddMedia from './InternalPages/2rwmMeta/AddMedia'
import EditMedia from './InternalPages/2rwmMeta/EditMedia'
import UploadMedia from './InternalPages/2rwmMeta/UploadMedia'
import Login from "./InternalPages/Login"
import "./InternalManagement.css"


export default function InternalManagement({ match }) {
    const [token, setToken] = useState("");
    const [username, setUsername] = useState("");

    const handleDataFromChild = (token, username) => {
        setToken(token);
        setUsername(username);
    }

    useEffect(() => {
        if(!localStorage.getItem("researchToken")){
            // alert("Please login");
        }else{
            setToken(localStorage.getItem("researchToken"));
            setUsername(localStorage.getItem("username"));
            // alert("You are already logged in. Remember to re-log every 1 hour")
        }
    }, [])

    return (
        <>
            <div className='container-fluid'>
                <div className='row'>
                    <div className='col-2 d-flex flex-column vh-100'>
                        <InternalNavbar />
                    </div>
                    <div className='col-9'>
                        <Login token={token} username={username} handleDataFromChild={handleDataFromChild}/>
                        { token &&
                        <Switch>
                            {/* <Route path={`${match.path}/Login`} render={(props) => <Login {...props} token={token}/>}/> */}
                            <Route path={`${match.path}/AddLocation`} render={(props) => <AddLocation {...props} token={token}/>}/>
                            <Route path={`${match.path}/EditLocation`} render={(props) => <EditLocation {...props} token={token}/>}/>
                            <Route path={`${match.path}/AddLTCAdmin`} render={(props) => <AddLTCAdmin {...props} token={token}/>}/>
                            <Route path={`${match.path}/EditLTCAdmin`} render={(props) => <EditLTCAdmin {...props} token={token}/>}/>
                            <Route path={`${match.path}/AddUnit`} render={(props) => <AddUnit {...props} token={token}/>}/>
                            <Route path={`${match.path}/EditUnit`} render={(props) => <EditUnit {...props} token={token}/>}/>
                            <Route path={`${match.path}/AddInternalAdmin`} render={(props) => <AddInternalAdmin {...props} token={token}/>}/>
                            <Route path={`${match.path}/EditInternalAdmin`} render={(props) => <EditInternalAdmin {...props} token={token}/>}/>
                            <Route path={`${match.path}/AddReportTask`} render={(props) => <AddReportTask {...props} token={token}/>}/>
                            <Route path={`${match.path}/EditReportTask`} render={(props) => <EditReportTask {...props} token={token}/>}/>
                            <Route path={`${match.path}/2rwmMeta/AddMedia`} render={(props) => <AddMedia {...props} token={token}/>}/>
                            <Route path={`${match.path}/2rwmMeta/EditMedia`} render={(props) => <EditMedia {...props} token={token}/>}/>
                            {/* <Route path={`${match.path}/2rwmMeta/BatchUpload`} render={(props) => <BatchUpload {...props} token={token}/>}/> */}
                            <Route path={`${match.path}/2rwmMeta/UploadMedia`} render={(props) => <UploadMedia {...props} token={token}/>}/>
                        </Switch>
                        }
                    </div>
                </div>
            </div>
        </>
    )
}