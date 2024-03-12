import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom-v5-compat";
import { Formik, Form } from "formik";
import Typography from "@mui/material/Typography";
import { VStack, COLORS, OtpInput } from "../core";
import Button from "@mui/material/Button";
import banner from "../../public/asset/login.png";
import { Alert } from "@mui/material";

const ActivateAccount = (props) => {
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState(null);
  const otpLength = 6;

  const onVerifyPressed = (verificationCode) => {
    // TODO: Use API call to verify code
    if (parseInt(verificationCode) !== 123456) {
      setErrorMessage("Incorrect code");
      console.log("Wrong code: " + verificationCode);
    } else {
      navigate("/successfullyactivated");
    }
  };

  const ErrorAlert = (props) => {
    const err_mss = errorMessage;
    if (err_mss) {
      return <Alert severity="error">{err_mss}</Alert>;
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
          Activate your account
        </Typography>
      </VStack>

      <p3>
        We have sent a verification email to{" "}
        <strong>user's email@mail.com.</strong>
      </p3>
      <p3>
        Please click on the link in the email to activate your account or type
        in the verification code:
      </p3>

      <ErrorAlert errorMessage />

      {/* <OtpInput /> */}

      <Formik
        initialValues={{
          verificationCode: "",
        }}
        onSubmit={(values) => {
          onVerifyPressed(values.verificationCode);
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
                {/* <LoginInput
                  name="verificationCode"
                  label="Verification Code"
                  placeholder={"#".repeat(otpLength)}
                  onChange={(e) => {
                    const otp = e.target.value;
                    const numericInput = otp.replace(/\D/g, ""); // Remove non-numeric characters

                    if (numericInput.length <= otpLength) {
                      setFieldValue("verificationCode", numericInput);
                    }
                  }}
                  validate={validators.required}
                  sx={{
                    borderRadius: "15px",
                    height: "45px",
                    width: "380px",
                    top: 4,
                  }}
                /> */}

                <OtpInput
                  onUpdate={(otpInput) => {
                    setFieldValue("verificationCode", otpInput);
                  }}
                />
              </VStack>

              <VStack alignment="center" padding={{ top: 10 }}>
                <Button
                  type="submit"
                  disabled={values.verificationCode.length < otpLength}
                  sx={{ boxShadow: 7, padding: "10px 25px" }}
                >
                  Verify
                </Button>
                <br />
              </VStack>

              <VStack
                alignment="center"
                textAlignment="center"
                padding={{ top: 15, bottom: 20 }}
              >
                <p3>Didn't receive the email? Check your spam inbox, or...</p3>
                <Button
                  component={Link}
                  color="primaryReverse"
                  sx={{ marginTop: 2, boxShadow: 7, padding: "5px 25px" }}
                >
                  Resend Email
                </Button>

                <br />
                <br />

                <p3>
                  If you are still having difficulties with your account, please{" "}
                  <a
                    href="https://healthyagemart.com/pages/contact-us"
                    target="_blank"
                    style={{
                      color: COLORS.BLUE,
                      textDecoration: "underline",
                      "font-weight": "bold",
                    }}
                  >
                    contact us
                  </a>{" "}
                  through Healthy Age Mart.
                </p3>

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

export default ActivateAccount;
