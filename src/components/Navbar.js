import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import NotifyMe from "react-notification-timeline";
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

export default function NavbarComponent({ isLoggedIn, setLeftToggled }) {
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
    <Navbar collapseOnSelect expand="lg">
      <Container>
        <Navbar.Brand onClick={() => setLeftToggled(true)}>
          <img
            alt=""
            src="/asset/centivizer_logo.png"
            width="40"
            height="30"
            className="d-inline-block align-left"
          />{" "}
          2RaceWithMe
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="responsive-navbar-nav" />
        <Navbar.Collapse id="responsive-navbar-nav">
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
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
