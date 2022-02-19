import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
// import NotifyMe from "react-notification-timeline";
import {
  Navbar,
  Nav,
  NavDropdown,
  Form,
  FormControl,
  Button,
  Container,
} from "react-bootstrap";
import { logout } from "../api-calls/user-api-calls";
import "./Navbar.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars
} from "@fortawesome/free-solid-svg-icons";


export default function NavbarComponent({ isLoggedIn, setLeftToggled, title, setRightToggled }) {
  const handleClickLogout = async (e) => {
    e.preventDefault();
    logout()
      .then((res) => {
        console.log("res:", res);
        localStorage.clear();
      })
      .catch(() => {
        alert("Error occur on logout");
        console.log("Error occur on login");
      });
  };

  return (
    <Navbar className="navbar-wrapper" collapseOnSelect expand="lg">
        <Navbar.Toggle aria-controls="responsive-navbar-nav" onClick={() => setLeftToggled(true)}>
          <FontAwesomeIcon icon={faBars} />
        </Navbar.Toggle>
        <Navbar.Brand>
          <p className="title">{title}</p>
          <p className="subtitle">2RaceWithMe</p>
        </Navbar.Brand>
        <div className="image-wrapper">
          <img src="/asset/user.png" onClick={() => setRightToggled(true)} />
        </div>
        {/* <Navbar.Collapse id="responsive-navbar-nav">
          {!isLoggedIn ? (
            <Nav className="ml-auto">
              <Nav.Link as={Link} to="/Login">
                Login
              </Nav.Link>
            </Nav>
          ) : (
            <Nav className="ml-auto">
              <Nav.Link as={Link} to="/text">
                Text
              </Nav.Link>
              <Nav.Link as={Link} to="/image">
                Image upload
              </Nav.Link>
              <Nav.Link as={Link} to="/Fileupload">
                File upload
              </Nav.Link>
              <Nav.Link as={Link} to="/Chat">
                Chat
              </Nav.Link>
              <Nav.Link as={Link} to="/" onClick={handleClickLogout}>
                Logout
              </Nav.Link>
              <li>
                <NotifyMe
                  data={[
                    {
                      update: "Edward: helloworld",
                      timestamp: 1596114688264,
                    },
                    {
                      update: "Edward: wassup",
                      timestamp: 1596119686811,
                    },
                    {
                      update: "Edward: wassup",
                      timestamp: 15961196868111,
                    },
                  ]}
                  storageKey="notific_key"
                  notific_key="timestamp"
                  notific_value="update"
                  heading="unread message"
                  sortedByKey={false}
                  // showDate={true}
                  size={16}
                  color="yellow"
                />
              </li>
            </Nav>
          )}
        </Navbar.Collapse> */}
    </Navbar>
  );
}
