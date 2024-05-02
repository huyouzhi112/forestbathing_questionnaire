import React from "react";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import DialogTitle from "@mui/material/DialogTitle";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import { Formik, Form } from "formik";
import FormControl from "@mui/material/FormControl";
import { COLORS, MyRadioGroup } from "../core";
import styled from "styled-components";
import FormLabel from "@mui/material/FormLabel";

const TitleText = styled.div`
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 700;
  font-size: 37px;
  line-height: 43px;
  color: #297f7e;
`;

const SubtitleText = styled.div`
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 600;
  font-size: 28px;
  line-height: 33px;
  color: #000000;
  mark {
    background-color: white;
    color: #6e1895;
  }
`;

const ContentText = styled.div`
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 400;
  font-size: 20px;
  line-height: 27px;
  text-align: center;
  color: #000000;
`;

export const ReportInfoDialog = (props) => {
  return (
    <Dialog
      open={props.open}
      onClose={props.handleClose}
      maxWidth="693px"
      PaperProps={{
        sx: {
          padding: "30px 40px",
          width: "693px",
          //   height: "929px",
          background: "#FFFFFF",
          boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.25)",
          borderRadius: "15px",
        },
      }}
    >
      <Stack sx={{ padding: "0 0 30px 50px" }} direction="row">
        <img
          style={{
            width: "20%",
            height: "auto",
            textAlign: "center",
            display: "block",
            borderRadius: "30px",
          }}
          src={props.icon}
        />
        <Stack sx={{ padding: "40px 0 0 20px" }} direction="column">
          <TitleText>{props.title}</TitleText>
          <SubtitleText>
            measured with <mark>{props.subtitle}</mark>
          </SubtitleText>
        </Stack>
      </Stack>
      <ContentText>{props.text}</ContentText>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          padding: "30px 0 0 0",
        }}
      >
        <Button
          color="primaryNewDataPage"
          onClick={props.handleClose}
          sx={{ padding: "8px 21px" }}
        >
          <Typography variant="checklistButton">Got it!</Typography>
        </Button>
      </Box>
    </Dialog>
  );
};
