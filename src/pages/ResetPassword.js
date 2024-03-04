import React, { useState } from "react";
import { Formik, Form } from "formik";
import IconButton from "@mui/material/IconButton";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import Typography from "@mui/material/Typography";
import InputAdornment from "@mui/material/InputAdornment";
import { VStack, COLORS, LoginInput, validators } from "../core";
import Button from "@mui/material/Button";
import banner from "../../public/asset/login.png";
import { Alert } from "@mui/material";

const ResetPassword = (props) => {
  const [errorMessage, setErrorMessage] = useState(null);

  const onResetPasswordPressed = async (newPassword) => {
    console.log("new password:", newPassword);
    setErrorMessage(null);
  };

  const ErrorAlert = (props) => {
    const err_msg = errorMessage;
    if (err_msg) {
      return <Alert severity="error">{err_msg}</Alert>;
    } else {
      return null;
    }
  };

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
      <VStack
        alignment="center"
        style={{ height: "48px" }}
        padding={{ top: 40 }}
      >
        <Typography
          sx={{ fontWeight: 700, fontSize: "48px", fontFamily: "Raleway" }}
        >
          Reset your password
        </Typography>
      </VStack>

      <ErrorAlert errorMessage />

      <Formik
        initialValues={{
          newPassword: "",
          showNewPassword: false,
          confirmNewPassword: "",
          showConfirmNewPassword: false,
        }}
        onSubmit={async (values) => {
          if (values.newPassword !== values.confirmNewPassword) {
            setErrorMessage("Passwords do not match");
            return;
          }

          onResetPasswordPressed(values.newPassword);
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
                  name="newPassword"
                  type={values.showNewPassword ? "text" : "password"}
                  label="New Password*"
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
                            "showNewPassword",
                            !values.showNewPassword
                          )
                        }
                        edge="end"
                      >
                        {values.showNewPassword ? (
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
                  name="confirmNewPassword"
                  type={values.showConfirmNewPassword ? "text" : "password"}
                  label="Confirm New Password*"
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
                            "showConfirmNewPassword",
                            !values.showConfirmNewPassword
                          )
                        }
                        edge="end"
                      >
                        {values.showConfirmNewPassword ? (
                          <VisibilityOffIcon />
                        ) : (
                          <VisibilityIcon />
                        )}
                      </IconButton>
                    </InputAdornment>
                  }
                  validate={validators.password}
                />
              </VStack>

              <VStack
                alignment="center"
                textAlignment="center"
                padding={{ top: 20 }}
              >
                <Button
                  type="submit"
                  disabled={!values.newPassword || !values.confirmNewPassword}
                  sx={{ boxShadow: 7, padding: "10px 25px" }}
                >
                  Send
                </Button>

                <br />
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
};

export default ResetPassword;
