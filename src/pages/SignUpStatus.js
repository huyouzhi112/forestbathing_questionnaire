import React from "react";
import { useLocation, Link } from "react-router-dom-v5-compat";
import { styled } from "@mui/system";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { COLORS, VStack } from "../core";

const StyledPaper = styled(Paper)({
  width: "100%",
  maxWidth: 800,
  padding: "20px 10px 10px",
});

export default function SignUpStatus(props) {
  const { state } = useLocation();

  return (
    <VStack
      alignment="center"
      justification="center"
      style={{
        backgroundColor: COLORS.BACKGROUND,
        minHeight: "100vh",
      }}
    >
      <StyledPaper>
        <VStack alignment="center">
          <Typography variant="h2">{state.title}</Typography>
          <br />
          <p>{state.message}</p>
          <p>
            <br />
            <Link to="/login">Return to Login Page</Link>
          </p>
        </VStack>
      </StyledPaper>
    </VStack>
  );
}
