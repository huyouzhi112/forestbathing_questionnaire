import React, { useState, useRef} from 'react'
import { Link } from "react-router-dom"
import "./InternalNavbar.css"

export default function InternalNavbar(props) {
    return (
        <>
        <div className="ml-3 mt-1">
            {/* <Link to="/InternalManagement" className='nav-link nav-element nav-title'>Login</Link> */}
            <button className='nav-link nav-title btn btn-dark w-100' data-toggle="collapse" type="button" data-target="#locationButton">Locations</button>
            <div className="collapse" id="locationButton">
            <Link to="/InternalManagement/AddLocation" className='nav-link btn btn-success mt-1'>Add</Link>
            <Link to="/InternalManagement/EditLocation" className='nav-link btn btn-primary mt-1'>Edit</Link>
            </div>
            <button className='nav-link nav-title btn btn-dark w-100' data-toggle="collapse" type="button" data-target="#externalAdminButton">External Admins</button>
            <div className="collapse" id="externalAdminButton">
            <Link to="/InternalManagement/AddLTCAdmin" className='nav-link btn btn-success mt-1'>Add</Link>
            <Link to="/InternalManagement/EditLTCAdmin" className='nav-link btn btn-primary mt-1'>Edit</Link>
            </div>
            <button className='nav-link nav-title btn btn-dark w-100' data-toggle="collapse" type="button" data-target="#unitButton">Units</button>
            <div className="collapse" id="unitButton">
            <Link to="/InternalManagement/AddUnit" className='nav-link btn btn-success mt-1'>Add 2RWM Unit</Link>
            <Link to="/InternalManagement/EditUnit" className='nav-link btn btn-primary mt-1'>Edit 2RWM Unit</Link>
            </div>
            <button className='nav-link nav-title btn btn-dark w-100' data-toggle="collapse" type="button" data-target="#internalAdminButton">Internal Admins</button>
            <div className="collapse" id="internalAdminButton">
            <Link to="/InternalManagement/AddInternalAdmin" className='nav-link btn btn-success mt-1'>Add</Link>
            <Link to="/InternalManagement/EditInternalAdmin" className='nav-link btn btn-primary mt-1'>Edit</Link>
            </div>
            <button className='nav-link nav-title btn btn-dark w-100' data-toggle="collapse" type="button" data-target="#reportTaskButton">Report Tasks</button>
            <div className="collapse" id="reportTaskButton">
            <Link to="/InternalManagement/AddReportTask" className='nav-link btn btn-success mt-1'>Add</Link>
            <Link to="/InternalManagement/EditReportTask" className='nav-link btn btn-primary mt-1'>Edit</Link>
            </div>
            <button className='nav-link nav-title btn btn-dark w-100' data-toggle="collapse" type="button" data-target="#metaButton">2RWM Meta</button>
            <div className="collapse" id="metaButton">
            <Link to="/InternalManagement/2rwmMeta/AddMedia" className='nav-link btn btn-success mt-1'>Add</Link>
            <Link to="/InternalManagement/2rwmMeta/EditMedia" className='nav-link btn btn-primary mt-1'>Edit</Link>
            <Link to="/InternalManagement/2rwmMeta/UploadMedia" className='nav-link btn btn-primary mt-1'>Upload</Link>
            </div>
            
        </div>
        </>
    )
}