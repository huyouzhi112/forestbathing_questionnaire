import React, { Component } from "react";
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

class NavbarComponent extends Component {
  constructor() {
    super();
    this.state = { isLoggedIn: false };
  }

  // Update navbar component when user logs in, to display "Login" or "Logout"
  componentDidMount() {
    if (sessionStorage.getItem("isLoggedIn") === "true") {
      this.setState((prevState) => {
        if (!prevState.isLoggedIn) {
          return { isLoggedIn: true };
        }
      });
    }
    if (sessionStorage.getItem("isLoggedIn") === "false") {
      this.setState((prevState) => {
        if (prevState.isLoggedIn) {
          return { isLoggedIn: false };
        }
      });
    }
  }

  render() {
    return (
      <Navbar collapseOnSelect expand="lg">
        <Container>
          <Navbar.Brand href="/">
            <img
              alt=""
              src="/asset/centivizer_logo.png"
              width="30"
              height="22"
              className="d-inline-block align-left"
            />{" "}
            2RaceWithMe
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="responsive-navbar-nav" />
          <Navbar.Collapse id="responsive-navbar-nav">
            {!this.state.isLoggedIn ? (
              <Nav className="ml-auto">
                <Nav.Link href="/Login">Login</Nav.Link>
              </Nav>
            ) : (
              <Nav className="ml-auto">
                <Nav.Link href="/Chat">Chat</Nav.Link>
                <Nav.Link
                  href="/"
                  onClick={() => {
                    window.sessionStorage.removeItem("isLoggedIn");
                    window.sessionStorage.removeItem("username");
                    window.location = "/";
                  }}
                >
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
}

export default NavbarComponent;
