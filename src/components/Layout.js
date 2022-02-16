import React, { useState, useEffect } from 'react';
import "./Layout.css";
import {
  ProSidebar,
  Menu,
  MenuItem
} from "react-pro-sidebar";
import Navbar from "./Navbar";

const Layout = ({ isLoggedIn, children, title }) => {

  // Left sidebar
  const [leftToggled, setLeftToggled] = useState(false);
  const [rightToggled, setRightToggled] = useState(false);

  return (
    <div className='layout-wrapper'>
      
      <div className='layout-inner-wrapper'>
        <div className='sidebar-wrapper'>
          {/* Left Sidebar */}
          <ProSidebar
            // left to right
            rtl={false}
            collapsed={false}
            toggled={leftToggled}
            breakPoint="md"
            onToggle={setLeftToggled}
          >
            <Menu iconShape='circle'>
              <MenuItem>Dashboard</MenuItem>
              <MenuItem>Dashboard</MenuItem>
              <MenuItem>Dashboard</MenuItem>
            </Menu>
          </ProSidebar>
        </div>
        <div>
          <Navbar isLoggedIn={isLoggedIn} setLeftToggled={setLeftToggled} title={title} setRightToggled={setRightToggled} />
          {children}
        </div>
        
        <div className='sidebar-wrapper'>
          {/* Right Sidebar */}
          <ProSidebar
            rtl={true}
            collapsed={false}
            toggled={rightToggled}
            onToggle={setRightToggled}
            breakPoint="xxl"
            width={150}
          >
            <Menu iconShape='circle'>
              <MenuItem>Lorem</MenuItem>
              <MenuItem>Lorem</MenuItem>
            </Menu>
          </ProSidebar>
        </div>
      </div>
    </div>
  )
}

export default Layout;
