import React, { useState } from 'react';
import "./Layout.css";
import {
  ProSidebar,
  Menu,
  MenuItem,

} from "react-pro-sidebar";
import Navbar from "./Navbar";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useHistory } from "react-router-dom";
import {
  faComment, 
  faChartBar,
  faCog,
  faSignOutAlt,
  faUser
} from "@fortawesome/free-solid-svg-icons";
import { logout } from '../api-calls/user-api-calls';

const SidebarMenuItem = ({ icon, title, linkTo, onClick, history, reload, setTogged }) => {
  return (
    <MenuItem onClick={() => {
      if (onClick !== undefined) {
        onClick();
      }
      if (reload) {
        window.location = linkTo;
      } else {
        history.push(linkTo);
      }
      setTogged(false);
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
  const history = useHistory();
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
              <img className='header-image' aria-label='Centivizer logo' src="/asset/centivizer_logo.png"></img>
              <p className='header-title'>Centivizer</p>
            </div>
            <Menu>
              {/* <SidebarMenuItem icon={faChartBar} title="Dashboard" linkTo="/video-conferencing-call/dashboard/data" />
              <SidebarMenuItem icon={faGamepad} title="Game" linkTo="/video-conferencing-call/dashboard/data" />
              <SidebarMenuItem icon={faUserFriends} title="Friends" linkTo="/video-conferencing-call/dashboard/data" /> */}
              <SidebarMenuItem icon={faUser} title="Profile" linkTo="/video-conferencing-call/dashboard/profile" history={history} setTogged={setLeftToggled} />
              <SidebarMenuItem icon={faChartBar} title="Usage Report" linkTo="/video-conferencing-call/dashboard/data" history={history} setTogged={setLeftToggled} />
              {localStorage.getItem('user_type') == 'admin' && <SidebarMenuItem icon={faCog} title="Register Unit" linkTo={`/video-conferencing-call/dashboard/unitRegister`} history={history} setTogged={setLeftToggled} />}
              <SidebarMenuItem icon={faComment} title="Chat" linkTo={`/video-conferencing-call/user/${userId}/chatMenu`} history={history} setTogged={setLeftToggled} />
            </Menu>
          </ProSidebar>
        </div>
        <div className='children-wrapper'>
          <div className='children'>
            <Navbar isLoggedIn={isLoggedIn} setLeftToggled={setLeftToggled} title={title} setRightToggled={setRightToggled} />
            <div className='children-body'>
              {children}
            </div>
          </div>
        </div>
        <div className='sidebar-wrapper profile'>
          {/* Right Sidebar */}
          <ProSidebar
            rtl={true}
            collapsed={false}
            toggled={rightToggled}
            onToggle={setRightToggled}
            breakPoint="xxl"
            width={270}
            collapsedWidth={270}
          >
            <Menu iconShape='circle'>
              <SidebarMenuItem icon={faCog} title="Profile Setting" linkTo={`/video-conferencing-call/dashboard/${userId}/userProfile`} history={history} setTogged={setRightToggled} />
              <SidebarMenuItem onClick={() => logout()} icon={faSignOutAlt} title="Logout" linkTo="/video-conferencing-call" reload={true} history={history} setTogged={setRightToggled} />
            </Menu>
          </ProSidebar>
        </div>
      </div>
    </div>
  )
}

export default Layout;
