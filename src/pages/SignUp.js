import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom-v5-compat";
import { Formik, Form } from "formik";
import IconButton from "@mui/material/IconButton";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import Typography from "@mui/material/Typography";
import InputAdornment from "@mui/material/InputAdornment";
import { COLORS, VStack, LoginInput, Dropdown, validators } from "../core";

import FormControlLabel from "@mui/material/FormControlLabel";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers";
import Button from "@mui/material/Button";
import logo from "../../public/asset/login.png";
import { signup } from "../backend/user-api-calls";
import { Alert, Checkbox, Grid } from "@mui/material";

export default function SignUp(props) {
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState(null);

  const onSignUpPressed = async (userType, data) => {
    signup(userType, data)
      .then((data) => {
        console.log("data:", data);
      })
      .then((data) => {
        const success = {
          title: "Thank you!",
          message: "You are signed up and ready to use 2RaceWithMe Dashboard.",
        };
        navigate("/status", { state: success });
      })
      .catch((err) => {
        setErrorMessage(err.message);
        console.log("Sign Up Error:", err.message);
        console.log("data:", data);
      });
  };

  function ErrorAlert(props) {
    const errMsg = errorMessage;
    if (errMsg) {
      return <Alert severity="error">{errMsg}</Alert>;
    } else {
      return null;
    }
  }

  return (
    <VStack
      justification="center"
      style={{
        backgroundColor: COLORS.BACKGROUND,
        minHeight: "100vh",
      }}
    >
      <VStack textAlignment="right" padding={{ right: 17, top: 17 }}>
        <a
          style={{
            color: "#297F7E",
            fontFamily: "Open Sans",
            fontStyle: "normal",
            fontWeight: 700,
            fontSize: "20px",
            lineHeight: "32px",
          }}
          href="#"
        >
          Need help with Signing Up?
        </a>
      </VStack>

      <VStack
        alignment="center"
        style={{
          margin: 0,
          padding: 0,
        }}
      >
        <img
          src={logo}
          id="logo"
          alt="logo"
          style={{
            flex: "1",
            objectFit: "scale-down",
            width: "407.64px",
            height: "304.6px",
          }}
        />
      </VStack>

      <Grid item>
        <Typography
          sx={{
            marginTop: "40px",
            marginBottom: "40px",
            fontWeight: 700,
            fontSize: "48px",
            fontFamily: "Raleway",
            textAlign: "center",
          }}
        >
          Sign Up
        </Typography>

        <ErrorAlert errorMessage />

        <Formik
          initialValues={{
            userType: "default",
            email: "",
            rfid: "",
            username: "",
            password: "",
            confirmPassword: "",
            showPassword: false,
            showConfirmPassword: false,
            firstName: "",
            lastName: "",
            phoneNumber: "",
            acceptTerms: false,
          }}
          onSubmit={async (values) => {
            let data;
            if (values.userType === "hamUser") {
              data = {
                rfid: values.rfid,
                username: values.username,
                password: values.password,
              };
            } else {
              data = {
                email: values.email,
                username: values.username,
                password: values.password,
              };
            }
            if (values.confirmPassword !== values.password) {
              setErrorMessage("Passwords do not match");
              return;
            }

            onSignUpPressed(values.userType, data);
          }}
        >
          {({ values, setFieldValue }) => {
            return (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Form>
                  <VStack
                    gap={15}
                    padding={{ left: 200, right: 200 }}
                    alignment="center"
                  >
                    <Dropdown
                      name="userType"
                      label="User Type"
                      sx={{
                        borderRadius: "15px",
                        height: "45px",
                        width: "380px",
                        top: 4,
                      }}
                      options={[
                        { name: "Select User Type", value: "default" },
                        { name: "Admin", value: "admin" },
                        //{ name: "User", value: "hamUser" },
                        { name: "Family", value: "centivizerpeople" },
                        { name: "Other", value: "other" },
                      ]}
                    />

                    {values.userType !== "default" ? (
                      <>
                        {values.userType === "hamUser" ? (
                          <LoginInput
                            name="rfid"
                            label="RFID Number*"
                            validate={validators.required}
                            sx={{
                              borderRadius: "15px",
                              height: "45px",
                              width: "380px",
                              top: 4,
                            }}
                          />
                        ) : (
                          <LoginInput
                            name="email"
                            label="Email Address*"
                            validate={validators.required}
                            sx={{
                              borderRadius: "15px",
                              height: "45px",
                              width: "380px",
                              top: 4,
                            }}
                          />
                        )}

                        <LoginInput
                          name="username"
                          label="Create Username*"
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
                          label="Create Password*"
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
                                  setFieldValue(
                                    "showPassword",
                                    !values.showPassword
                                  )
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

                        <LoginInput
                          name="confirmPassword"
                          type={
                            values.showConfirmPassword ? "text" : "password"
                          }
                          label="Confirm Password*"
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
                                  setFieldValue(
                                    "showConfirmPassword",
                                    !values.showConfirmPassword
                                  )
                                }
                                edge="end"
                              >
                                {values.showConfirmPassword ? (
                                  <VisibilityOffIcon />
                                ) : (
                                  <VisibilityIcon />
                                )}
                              </IconButton>
                            </InputAdornment>
                          }
                          validate={validators.password}
                        />

                        <br />
                        <br />
                        <br />

                        <LoginInput
                          name="firstName"
                          label="First Name (optional)"
                          sx={{
                            borderRadius: "15px",
                            height: "45px",
                            width: "380px",
                            top: 4,
                          }}
                        />

                        <LoginInput
                          name="lastName"
                          label="Last Name (optional)"
                          sx={{
                            borderRadius: "15px",
                            height: "45px",
                            width: "380px",
                            top: 4,
                          }}
                        />

                        {values.userType === "hamUser" ? (
                          <LoginInput
                            name="email"
                            label="Email Address (optional)"
                            sx={{
                              borderRadius: "15px",
                              height: "45px",
                              width: "380px",
                              top: 4,
                            }}
                          />
                        ) : (
                          ""
                        )}

                        <LoginInput
                          name="phoneNumber"
                          label="Phone Number (optional)"
                          sx={{
                            borderRadius: "15px",
                            height: "45px",
                            width: "380px",
                            top: 4,
                          }}
                        />

                        <FormControlLabel
                          control={
                            <Checkbox
                              name="acceptTerms"
                              required={true}
                              className={"form-check-input"}
                              onChange={() =>
                                setFieldValue(
                                  "acceptTerms",
                                  !values.acceptTerms
                                )
                              }
                            />
                          }
                          label="I agree to have 2RaceWithMe collect my exercise data for research needs"
                          sx={{ textAlign: "center", width: "380px", top: 4 }}
                        />

                        <VStack alignment="center" padding={{ top: 10 }}>
                          <Button
                            type="submit"
                            disabled={
                              values.userType === "hamUser"
                                ? !values.rfid ||
                                  !values.username ||
                                  !values.password ||
                                  !values.confirmPassword ||
                                  !values.acceptTerms
                                : !values.email ||
                                  !values.username ||
                                  !values.password ||
                                  !values.confirmPassword ||
                                  !values.acceptTerms
                            }
                            sx={{ boxShadow: 7, padding: "10px 25px" }}
                          >
                            Sign Up
                          </Button>
                          <br />
                        </VStack>
                      </>
                    ) : (
                      ""
                    )}
                  </VStack>

                  <br />

                  <VStack
                    alignment="center"
                    textAlignment="center"
                    padding={{ top: 15, bottom: 20 }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        width: "50%",
                      }}
                    >
                      <hr style={{ flex: "2", borderTop: "2px solid black" }} />
                      <span style={{ margin: "0 20px" }}>OR</span>
                      <hr style={{ flex: "2", borderTop: "2px solid black" }} />
                    </div>

                    <br />
                    <br />

                    <h3>Already Signed Up?</h3>

                    <br />

                    <Button
                      component={Link}
                      color="primaryReverse"
                      to="/login"
                      sx={{ marginTop: 2, boxShadow: 7, padding: "5px 25px" }}
                    >
                      Log in
                    </Button>

                    <br />
                    <br />
                    <br />
                  </VStack>
                </Form>
              </LocalizationProvider>
            );
          }}
        </Formik>
      </Grid>
    </VStack>
  );
}
