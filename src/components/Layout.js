import React, { useState } from 'react';
import "./Layout.css";
import {
  ProSidebar,
  Menu,
  MenuItem
} from "react-pro-sidebar";
import Navbar from "./Navbar";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faComment, 
  faChartBar,
  faCog,
  faSignOutAlt,
  faGamepad,
  faUser,
  faUserFriends,
} from "@fortawesome/free-solid-svg-icons";
import { logout } from '../api-calls/user-api-calls';

const SidebarMenuItem = ({ icon, title, linkTo, onClick }) => {
  return (
    <MenuItem onClick={() => {
      if (onClick !== undefined) {
        onClick();
      }
      window.location = linkTo;
    }}>
      <div className='menu-item'>
        <FontAwesomeIcon className='menu-item-icon' icon={icon} />
        <span className='menu-item-body'>{title}</span>
      </div>
    </MenuItem>
  )
}


const Layout = ({ isLoggedIn, children, title, userId }) => {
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
            <div className='header'>
              <img className='header-image' src="/asset/centivizer_logo.png"></img>
              <p className='header-title'>Centivizer</p>
            </div>
            <Menu>
              <SidebarMenuItem icon={faChartBar} title="Dashboard" linkTo="/dashboard/data" />
              {/* <SidebarMenuItem icon={faGamepad} title="Game" linkTo="/dashboard/data" /> */}
              <SidebarMenuItem icon={faUser} title="Profile" linkTo="/dashboard/data" />
              {/* <SidebarMenuItem icon={faUserFriends} title="Friends" linkTo="/dashboard/data" /> */}
              <SidebarMenuItem icon={faChartBar} title="Usage Report" linkTo="/dashboard/data" />
              <SidebarMenuItem icon={faComment} title="Chat" linkTo={`/user/${userId}/chatMenu`} />
            </Menu>
          </ProSidebar>
        </div>
        <div className='children'>
          <Navbar isLoggedIn={isLoggedIn} setLeftToggled={setLeftToggled} title={title} setRightToggled={setRightToggled} />
          {children}
        </div>
        <div className='sidebar-wrapper profile'>
          {/* Right Sidebar */}
          <ProSidebar
            rtl={true}
            collapsed={false}
            toggled={rightToggled}
            onToggle={setRightToggled}
            breakPoint="xxl"
            width={250}
            collapsedWidth={250}
          >
            <Menu iconShape='circle'>
              <SidebarMenuItem icon={faCog} title="Profile Setting" linkTo={`/dashboard/${userId}/userProfile`} />
              <SidebarMenuItem onClick={() => logout()} icon={faSignOutAlt} title="Logout" linkTo="/" />
            </Menu>
          </ProSidebar>
        </div>
      </div>
    </div>
  )
}

export default Layout;
