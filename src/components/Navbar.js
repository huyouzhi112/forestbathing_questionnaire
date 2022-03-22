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
          <img src="/asset/user.png" aria-label="User profile image" onClick={() => setRightToggled(true)} />
        </div>
    </Navbar>
  );
}
