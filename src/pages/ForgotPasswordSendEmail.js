import React, { useState } from "react";
import { Formik, Form } from "formik";
import Typography from "@mui/material/Typography";
import { VStack, COLORS, LoginInput, validators } from "../core";
import Button from "@mui/material/Button";
import banner from "../../public/asset/login.png";
import { Alert } from "@mui/material";

const ForgotPasswordSendEmail = (props) => {
  const [errorMessage, setErrorMessage] = useState(null);

  const onSendPressed = async (email) => {
    console.log("email:", email);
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
          email: "",
        }}
        onSubmit={async (values) => {
          onSendPressed(values.email);
        }}
      >
        {({ values }) => {
          return (
            <Form>
              <VStack
                gap={25}
                padding={{ left: 200, right: 200, top: 16 }}
                alignment="center"
              >
                <LoginInput
                  name="email"
                  label="Email"
                  validate={validators.required}
                  sx={{
                    borderRadius: "15px",
                    height: "45px",
                    width: "380px",
                    top: 4,
                  }}
                />
              </VStack>

              <VStack
                alignment="center"
                textAlignment="center"
                padding={{ top: 20 }}
              >
                <Button
                  type="submit"
                  disabled={!values.email}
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

export default ForgotPasswordSendEmail;
