import React from "react";
import { Link } from "react-router-dom-v5-compat";
import Typography from "@mui/material/Typography";
import { VStack, COLORS } from "../core";
import Button from "@mui/material/Button";
import banner from "../../public/asset/login.png";

const SuccessfullyActivated = (props) => {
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
          Your account is successfully created
        </Typography>
      </VStack>

      <p3>
        Now you can login to your account and explore your personalized
        dashboard!
      </p3>

      <Button
        component={Link}
        to="/login"
        sx={{ marginTop: 2, boxShadow: 7, padding: "5px 25px" }}
      >
        Back to Login Page
      </Button>

      <br />
      <br />
      <br />
      <br />
    </VStack>
  );
};

export default SuccessfullyActivated;
