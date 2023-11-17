import React, { useState, useRef} from 'react'
import { Link } from "react-router-dom"
import "./InternalNavbar.css"

export default function InternalNavbar(props) {
    return (
        <>
        <div className="ml-3">
            {/* <Link to="/InternalManagement" className='nav-link nav-element nav-title'>Login</Link> */}
            <div className='nav-link nav-title'>Locations</div>
            <Link to="/InternalManagement/AddLocation" className='nav-link nav-element'>Add</Link>
            <Link to="/InternalManagement/EditLocation" className='nav-link nav-element'>Edit</Link>
            <div className='nav-link nav-title'>External Admins</div>
            <Link to="/InternalManagement/AddLTCAdmin" className='nav-link nav-element'>Add</Link>
            <Link to="/InternalManagement/EditLTCAdmin" className='nav-link nav-element'>Edit</Link>
            <div className='nav-link nav-title'>Units</div>
            <Link to="/InternalManagement/AddUnit" className='nav-link nav-element'>Add</Link>
            <Link to="/InternalManagement/EditUnit" className='nav-link nav-element'>Edit</Link>
            <div className='nav-link nav-title'>Internal Admins</div>
            <Link to="/InternalManagement/AddInternalAdmin" className='nav-link nav-element'>Add</Link>
            <Link to="/InternalManagement/EditInternalAdmin" className='nav-link nav-element'>Edit</Link>
        </div>
        </>
    )
}