import React, { useState } from 'react';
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

  return (
    <div className='layout-wrapper'>
      <Navbar isLoggedIn={isLoggedIn} setLeftToggled={setLeftToggled} title={title} />
      <div className='layout-inner-wrapper'>
        <div className='sidebar-wrapper'>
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
        {children}
      </div>
    </div>
  )
}

export default Layout;
