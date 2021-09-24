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
    this.handleNavbarCollapse = this.handleNavbarCollapse.bind(this);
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

  // Collapse navabr after clicked on mobile screens
  handleNavbarCollapse() {
    document.querySelector("#navbarTogglerDemo01").classList.remove("show");
  }

  render() {
    return (
      // <Navbar collapseOnSelect expand="lg">
      //   <Container>
      //     <Navbar.Brand href="/">
      //       <img
      //         alt=""
      //         src="/asset/centivizer_logo.png"
      //         width="30"
      //         height="22"
      //         className="d-inline-block align-left"
      //       />{" "}
      //       2RaceWithMe
      //     </Navbar.Brand>
      //     <Navbar.Toggle aria-controls="responsive-navbar-nav" />
      //     <Navbar.Collapse id="responsive-navbar-nav">
      //       {!this.state.isLoggedIn ? (
      //         <Nav className="ml-auto">
      //           <Nav.Link href="/Login">Login</Nav.Link>
      //         </Nav>
      //       ) : (
      //         <Nav className="ml-auto">
      //           <Nav.Link href="/Chat">Chat</Nav.Link>
      //           <Nav.Link
      //             href="/"
      //             onClick={() => {
      //               window.sessionStorage.removeItem("isLoggedIn");
      //               window.sessionStorage.removeItem("username");
      //               window.location = "/";
      //             }}
      //           >
      //             Logout
      //           </Nav.Link>
      //           <li>
      //             <NotifyMe
      //               data={[
      //                 {
      //                   update: "Edward: helloworld",
      //                   timestamp: 1596114688264,
      //                 },
      //                 {
      //                   update: "Edward: wassup",
      //                   timestamp: 1596119686811,
      //                 },
      //                 {
      //                   update: "Edward: wassup",
      //                   timestamp: 15961196868111,
      //                 },
      //               ]}
      //               storageKey="notific_key"
      //               notific_key="timestamp"
      //               notific_value="update"
      //               heading="unread message"
      //               sortedByKey={false}
      //               // showDate={true}
      //               size={16}
      //               color="yellow"
      //             />
      //           </li>
      //         </Nav>
      //       )}
      //     </Navbar.Collapse>
      //   </Container>
      // </Navbar>



        <nav className="navbar navbar-custom navbar-expand-lg">
            <Link to="/" className="navbar-brand">
                <img src="logo.webp_" onError="javascript:this.src='logo.webp_';" height="30" alt="logo"></img>
                <span className="full-stop"> 2RaceWithMe</span>
            </Link>
            <button
                className="navbar-toggler"
                type="button"
                data-toggle="collapse"
                data-target="#navbarTogglerDemo01"
                aria-controls="navbarTogglerDemo01"
                aria-expanded="false"
                aria-label="Toggle navigation"
            >
                <span>
                    <i className="fa fa-bars"></i>
                </span>
            </button>
            <div
                className="collapse navbar-collapse"
                id="navbarTogglerDemo01"
            >

                {/* Display "Login" or "Logout" link based on the state of the navbar component */}
                {!this.state.isLoggedIn ? (
                    <ul className="navbar-nav mr-auto mt-2 mt-lg-0">
                        <li className="navbar-item">
                            <Link
                                to="/login"
                                className="nav-link"
                                // Collapse the navbar once an item is clicked
                                onClick={this.handleNavbarCollapse}
                            >
                                Login
                            </Link>
                        </li>
                    </ul>
                ) : (
                    <ul className="navbar-nav mr-auto mt-2 mt-lg-0">
                        <li className="navbar-item">
                            <Link
                                to="/Chat"
                                className="nav-link"
                                // Collapse the navbar once an item is clicked
                                onClick={this.handleNavbarCollapse}
                            >
                                Chat
                            </Link>
                        </li>

                        <li className="navbar-item">
                            <Link
                                to="/logout"
                                className="nav-link"
                                onClick={() => {
                                    window.sessionStorage.removeItem(
                                        "isLoggedIn"
                                    );
                                    window.sessionStorage.removeItem(
                                        "username"
                                    );
                                    window.location = "/";
                                }}
                            >
                                Logout
                            </Link>
                        </li>
                        <li><NotifyMe
                            data={[
                                {
                                    "update": "Edward: helloworld",
                                    "timestamp": 1596114688264
                                },
                                {
                                    "update": "Edward: wassup",
                                    "timestamp": 1596119686811
                                }, {
                                    "update": "Edward: wassup",
                                    "timestamp": 15961196868111
                                }
                            ]}
                            storageKey='notific_key'
                            notific_key='timestamp'
                            notific_value='update'
                            heading='unread message'
                            sortedByKey={false}
                            // showDate={true}
                            size={16}
                            color="yellow"
                        />
                        </li>
                    </ul>
                )}

            </div>
        </nav>
    );
  }
}

export default NavbarComponent;
