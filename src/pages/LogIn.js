import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom-v5-compat";
import { Formik, Form } from "formik";
import IconButton from "@mui/material/IconButton";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import Typography from "@mui/material/Typography";
import InputAdornment from "@mui/material/InputAdornment";
import { COLORS, VStack, LoginInput, Dropdown, validators } from "../core";
import Button from "@mui/material/Button";
import banner from "../../public/asset/login.png";
import { login } from "../api-calls/user-api-calls";
import { Alert } from "@mui/material";

export default function LogIn(props) {
  const [errorMessage, setErrorMessage] = useState(null);
  const navigate = useNavigate();

  const onLoginPressed = async (usertype, username, password) => {
    login(usertype, username, password)
      .then((data) => {
        localStorage.setItem("token", data["token"]);
        document.cookie = `__TOKEN=${encodeURIComponent(data["token"])}; path=/;`;
        if(data["user"]["user_type"] === "admin" || data["user"]["user_type"] === "EPAU"){
          localStorage.setItem("user_type", "admin");
          localStorage.setItem("user_id", data["user"]["id"]);
          localStorage.setItem("first_name", data["user"]["first_name"]);
          localStorage.setItem("last_name", data["user"]["last_name"]);
          localStorage.setItem("email", data["user"]["email"]);
          navigate('/home')
        }
        if(data["user"]["usertype"] === "family"){
          localStorage.setItem("user_type", "family");
          localStorage.setItem("user_id", data["user"]["id"]);
          localStorage.setItem("first_name", data["user"]["first_name"]);
          localStorage.setItem("last_name", data["user"]["last_name"]);
          localStorage.setItem("email", data["user"]["email"]);
          navigate('/family')
        }
      })
      // .then(() => {
      //   if (localStorage.getItem("token")) {
      //     // console.log(window.location.pathname);
      //     setTimeout(window.location.reload(), 300);
      //   }
      // })
      .catch((err) => {
        setErrorMessage(err.message);
        console.log("Login Error:", err.message);
      });
  };

  function ErrorAlert(props) {
    const err_msg = errorMessage;
    if (err_msg) {
      return <Alert severity="error">{err_msg}</Alert>;
    } else {
      return null;
    }
  }

  return (
    <VStack
      alignment="center"
      justification="center"
      style={{
        backgroundColor: COLORS.BACKGROUND,
        minHeight: "100vh",
      }}
    >
      {/* 2RaceWithMe Logo */}
      <VStack alignment="center" padding={{ top: 44 }}>
        <img
          src={banner}
          id="banner"
          alt="banner"
          style={{
            flex: "1",
            width: 450,
            left: "calc(50% - 407.64px/2 - 9.76px)",
          }}
        />
      </VStack>

      {/* Page Title */}
      <Typography
        sx={{
          marginTop: "35px",
          marginBottom: "20px !important",
          fontWeight: 700,
          fontSize: "48px",
          fontFamily: "Raleway",
        }}
      >
        Log In
      </Typography>

      <ErrorAlert errorMessage />

      <Formik
        initialValues={{
          username: "",
          password: "",
          usertype: "",
          showPassword: false,
        }}
        onSubmit={async (values) => {
          onLoginPressed(values.usertype, values.username, values.password);
        }}
      >
        {({ values, setFieldValue }) => {
          return (
            <Form>
              <VStack
                gap={25}
                padding={{ left: 200, right: 200, top: 16 }}
                alignment="center"
              >
                <LoginInput
                  name="username"
                  label="Username"
                  validate={validators.required}
                  sx={{
                    borderRadius: "15px",
                    height: "45px",
                    width: "380px",
                    top: 4,
                  }}
                />
                <LoginInput
                  name="password"
                  type={values.showPassword ? "text" : "password"}
                  label="Password"
                  sx={{
                    borderRadius: "15px",
                    height: "45px",
                    width: "380px",
                    top: 4,
                  }}
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() =>
                          setFieldValue("showPassword", !values.showPassword)
                        }
                        edge="end"
                      >
                        {values.showPassword ? (
                          <VisibilityOffIcon />
                        ) : (
                          <VisibilityIcon />
                        )}
                      </IconButton>
                    </InputAdornment>
                  }
                  validate={validators.password}
                />
                <Dropdown
                  label="User Type"
                  name="usertype"
                  validate={validators.required}
                  sx={{
                    borderRadius: "15px",
                    height: "45px",
                    width: "380px",
                    top: 4,
                  }}
                  options={[
                    { name: "Admin", value: "admin" },
                    { name: "User", value: "hamUser" },
                    //{ name: "Family", value: "centivizerpeople" },
                    { name: "Family", value: "family" },
                    { name: "EPAU", value: "EPAU" },
                    { name: "Other", value: "other" },
                  ]}
                />
              </VStack>

              <VStack
                alignment="center"
                textAlignment="center"
                padding={{ top: 20 }}
              >
                {/* <a style ={{color: '#297F7E', fontFamily: 'Open Sans',fontStyle: 'normal', fontWeight: 700, fontSize: '20px',lineHeight: '32px'}} href="#">Forgot password?</a> */}
                <Link
                  style={{
                    color: "#297F7E",
                    fontFamily: "Open Sans",
                    fontStyle: "normal",
                    fontWeight: 700,
                    fontSize: "20px",
                    lineHeight: "32px",
                  }}
                  to="/forgotpassword"
                >
                  Forgot password?
                </Link>

                <br />

                <Button
                  type="submit"
                  disabled={
                    !values.username || !values.password || !values.usertype
                  }
                  sx={{ boxShadow: 7, padding: "10px 25px" }}
                >
                  Log In
                </Button>
              </VStack>

              <VStack
                alignment="center"
                textAlignment="center"
                padding={{ top: 35, bottom: 20 }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    width: "100%",
                  }}
                >
                  <hr style={{ flex: "2", borderTop: "2px solid black" }} />
                  <span style={{ margin: "0 20px" }}>OR</span>
                  <hr style={{ flex: "2", borderTop: "2px solid black" }} />
                </div>

                <br />

                <p>
                  <h3>New 2RaceWithMe user?</h3>
                </p>

                <p3>
                  If you have received a registration email from us, please sign
                  up below
                </p3>

                <br />

                <Button
                  component={Link}
                  color="primaryReverse"
                  to="/signup"
                  sx={{ marginTop: 2, boxShadow: 7, padding: "5px 25px" }}
                >
                  Sign Up
                </Button>

                <br />
                <br />
                <br />
                <br />
              </VStack>
            </Form>
          );
        }}
      </Formik>
    </VStack>
  );
}
