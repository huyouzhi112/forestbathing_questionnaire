import React, { useEffect, useState } from "react";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import { Formik, Form } from "formik";

import Avatar from "@mui/material/Avatar";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import ListItemText from "@mui/material/ListItemText";
import DialogTitle from "@mui/material/DialogTitle";
import Dialog from "@mui/material/Dialog";
import AddIcon from "@mui/icons-material/Add";
import Radio from "@mui/material/Radio";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import Grid from "@mui/material/Grid";

export const hydrationOptionsData = [
  "Less than 1 cup",
  "3-6 cups",
  "6 - 9 cups",
  "9-12 cups",
  "12-15 cups",
  "More Than 15 cups",
];
const sleepOptionsData = [
  "Less than 6 hours",
  "6-8 hours",
  "8 - 10 hours",
  "More than 10 hours",
];
const exerciseOptionsData = [
  "0 - 15 minutes",
  "15 - 30 minutes",
  "30 - 45 minutes",
  "45 - 60 minutes",
  "More than an hour",
];
const socialInteractionOptionsData = [
  "0 - 15 minutes",
  "15 - 30 minutes",
  "30 - 45 minutes",
  "45 - 60 minutes",
  "More than an hour",
];
const energyOptionsData = [
  "Sad",
  "Somewhat sad",
  "Neutral",
  "Somewhat happy",
  "Happy",
];
const moodOptionsData = [
  "Tired",
  "Somewhat tired",
  "Neutral",
  "Somewhat energetic",
  "Energetic",
];
const questionsData = [
  "How many cups of water did you drink today?",
  "How many hours of sleep have you had today?",
  "How many minutes of exercise have you gotten today?",
  "How many minutes of social interaction have you had today?",
  "Rate your happiness level of the day:",
  "Rate your energy level of the day:",
];

export const optionsData = {
  hydration: hydrationOptionsData,
  sleep: sleepOptionsData,
  exercise: exerciseOptionsData,
  socialInteraction: socialInteractionOptionsData,
  energy: energyOptionsData,
  mood: moodOptionsData,
};

export const ChecklistDialog = (props) => {
  //const
  //let currentDate = new Date();
  function getOptionsList(optionsData, questionIndex) {
    return optionsData.map(function (item) {
      if (questionIndex <= 4) {
        return (
          <Grid item xs={4}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                padding: 0,
              }}
            >
              <input
                style={{
                  width: "16px",
                  height: "16px",
                  margin: "0 13px 0 0",
                  justifyContent: "center",
                  alignItems: "center",
                }}
                type="radio"
                name={`Q${questionIndex}`}
              />
              <label for="age2">
                <Typography variant="body2">{item}</Typography>
              </label>
            </Box>
          </Grid>
        );
      } else if (questionIndex >= 5) {
        return (
          <Grid item xs={12 / 5} sx={{ padding: "10px 1px" }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "0px",
                gap: "6px",
              }}
            >
              <input
                style={{
                  width: "16px",
                  height: "16px",
                  margin: "0",
                  justifyContent: "center",
                  alignItems: "center",
                }}
                type="radio"
                name={`Q${questionIndex}`}
                value="wi"
              />
              <label for="age2">
                <Typography variant="body2" align="center">
                  {item}
                </Typography>
              </label>
            </Box>
          </Grid>
        );
      } else {
        return;
      }
    });
  }
  const optionsList1 = getOptionsList(hydrationOptionsData, 1);
  const optionsList2 = getOptionsList(sleepOptionsData, 2);
  const optionsList3 = getOptionsList(exerciseOptionsData, 3);
  const optionsList4 = getOptionsList(socialInteractionOptionsData, 4);
  const optionsList5 = getOptionsList(energyOptionsData, 5);
  const optionsList6 = getOptionsList(moodOptionsData, 6);

  let currentDateString = props.selectedMonthAndYear.toLocaleString("en-US", {
    month: "long",
  });
  currentDateString =
    currentDateString +
    " " +
    props.selectedDate +
    ", " +
    props.selectedMonthAndYear.getFullYear();

  const StyledForm = {
    alignItems: "center",
    padding: "0px",
    gap: "25px",

    // width: "613px",
    // height: "785px",
  };

  const StyledQuestionStack = {
    // display: "flex",
    // flexDirection: "column",
    // alignItems: "center",
    padding: "0px",
    gap: "10px",

    //width: "613px",
    //height: "785px",
    // temporaly shrink
    //height: "600px",
  };

  const StyledIndexContrainer = {
    padding: "0px",
    width: "24px",
    height: "24px",
    gap: "11px",
  };

  const StyledCircle = {
    width: "24px",
    height: "24px",
    boxSizing: "border-box",
    border: "1px solid #3CBBB9",
    borderRadius: "30px",
    alignItems: "center",
  };

  const StyledIndexNumber = {
    width: "10px",
    height: "22px",
    padding: "0px 6px",
    fontFamily: "Open Sans",
    fontStyle: "normal",
    fontWeight: "400",
    fontSize: "16px",
    lineHeight: "22px",
    /* identical to box height */

    textAlign: "center",

    color: "#3CBBB9",
  };

  const StyledQuesionAndAnswerContainer = {
    padding: "0px",
    gap: "10px",
    //width: "552px",
    //height: "82px",
  };

  const StyledQustion = {
    width: "470px",
    height: "22px",

    fontFamily: "Open Sans",
    fontStyle: "normal",
    fontWeight: "400",
    fontSize: "16px",
    lineHeight: "22px",
    /* identical to box height */

    color: "#474747",
  };

  const SytledAnswerGrid = {
    padding: "0px",
    //gap: "6px",

    width: "552px",
    //height: "50px",
  };

  const StyledSubmitButton = {
    // display: "flex",
    // flexDirection: "row",
    // justifyContent: "center",
    alignItems: "center",
    padding: "8px 15px",
    gap: "10px",

    margin: "25px 0 0 0 ",
    width: "100px",
    height: "38px",

    //background: "#3CBBB9",
    borderRadius: "20px",
    borderWidth: 0,
  };

  const StyledDarkStackItem = {
    padding: "10px 15px",
    //gap: "7px",

    width: "613px",
    //height: "102px",

    background: "#F9F9F9",
    borderRadius: "10px",
  };

  const StyledLightStackItem = {
    padding: "10px 15px",

    width: "613px",
    //height: "102px",

    background: "#FFFFFF",
    borderRadius: "10px",
  };

  return (
    <Dialog
      open={props.open}
      onClose={props.handleClose}
      maxWidth="1283px"
      PaperProps={{
        style: {
          padding: "30px 40px",
          //width: "693px",
          //height: "929px",
          gap: "15px",

          background: "#FFFFFF",
          boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.25)",
          borderRadius: "15px",
        },
      }}
    >
      <DialogTitle sx={{ padding: 0 }}>
        <Typography variant={"h2"}>Complete Checklist</Typography>
        <Typography variant={"h4"} sx={{ color: "#787878" }}>
          {currentDateString}
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ padding: 0 }}>
        <Formik
          style={StyledForm}
          initialValues={{ sleep: "", water: "" }}
          validate={(values) => {
            const errors = {};
            if (!values.email) {
              errors.email = "Required";
            } else if (
              !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
            ) {
              errors.email = "Invalid email address";
            }
            return errors;
          }}
          onSubmit={(values, { setSubmitting }) => {
            setTimeout(() => {
              alert(JSON.stringify(values, null, 2));
              setSubmitting(false);
            }, 400);
          }}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleBlur,
            handleSubmit,
            isSubmitting,
          }) => (
            <div>
              <Form
                //onSubmit={handleSubmit}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <Stack sx={StyledQuestionStack} spacing={0}>
                  <Stack sx={StyledDarkStackItem} direction="row" spacing="7px">
                    <Box sx={StyledIndexContrainer}>
                      <Box sx={StyledCircle}>
                        <Typography sx={StyledIndexNumber}>1</Typography>
                      </Box>
                    </Box>
                    <Box sx={StyledQuesionAndAnswerContainer}>
                      <Stack spacing="10px">
                        <Typography sx={StyledQustion}>
                          {questionsData[0]}
                        </Typography>
                        <Grid
                          rowSpacing={"6px"}
                          container
                          sx={SytledAnswerGrid}
                        >
                          {optionsList1}
                        </Grid>
                      </Stack>
                    </Box>
                  </Stack>

                  <Stack
                    sx={StyledLightStackItem}
                    direction="row"
                    spacing="7px"
                  >
                    <Box sx={StyledIndexContrainer}>
                      <Box sx={StyledCircle}>
                        <Typography sx={StyledIndexNumber}>2</Typography>
                      </Box>
                    </Box>
                    <Box sx={StyledQuesionAndAnswerContainer}>
                      <Stack spacing="10px">
                        <Typography sx={StyledQustion}>
                          {questionsData[1]}
                        </Typography>
                        <Grid
                          rowSpacing={"6px"}
                          container
                          sx={SytledAnswerGrid}
                        >
                          {optionsList2}
                        </Grid>
                      </Stack>
                    </Box>
                  </Stack>

                  <Stack sx={StyledDarkStackItem} direction="row" spacing="7px">
                    <Box sx={StyledIndexContrainer}>
                      <Box sx={StyledCircle}>
                        <Typography sx={StyledIndexNumber}>3</Typography>
                      </Box>
                    </Box>
                    <Box sx={StyledQuesionAndAnswerContainer}>
                      <Stack spacing="10px">
                        <Typography sx={StyledQustion}>
                          {questionsData[2]}
                        </Typography>
                        <Grid
                          rowSpacing={"6px"}
                          container
                          sx={SytledAnswerGrid}
                        >
                          {optionsList3}
                        </Grid>
                      </Stack>
                    </Box>
                  </Stack>

                  <Stack
                    sx={StyledLightStackItem}
                    direction="row"
                    spacing="7px"
                  >
                    <Box sx={StyledIndexContrainer}>
                      <Box sx={StyledCircle}>
                        <Typography sx={StyledIndexNumber}>4</Typography>
                      </Box>
                    </Box>
                    <Box sx={StyledQuesionAndAnswerContainer}>
                      <Stack spacing="10px">
                        <Typography sx={StyledQustion}>
                          {questionsData[3]}
                        </Typography>
                        <Grid
                          rowSpacing={"6px"}
                          container
                          sx={SytledAnswerGrid}
                        >
                          {optionsList4}
                        </Grid>
                      </Stack>
                    </Box>
                  </Stack>

                  <Stack sx={StyledDarkStackItem} direction="row" spacing="7px">
                    <Box sx={StyledIndexContrainer}>
                      <Box sx={StyledCircle}>
                        <Typography sx={StyledIndexNumber}>5</Typography>
                      </Box>
                    </Box>
                    <Box sx={StyledQuesionAndAnswerContainer}>
                      <Stack spacing="10px">
                        <Typography sx={StyledQustion}>
                          {questionsData[4]}
                        </Typography>
                        <Grid
                          rowSpacing={"6px"}
                          container
                          sx={SytledAnswerGrid}
                        >
                          {optionsList5}
                        </Grid>
                      </Stack>
                    </Box>
                  </Stack>

                  <Stack
                    sx={StyledLightStackItem}
                    direction="row"
                    spacing="7px"
                  >
                    <Box sx={StyledIndexContrainer}>
                      <Box sx={StyledCircle}>
                        <Typography sx={StyledIndexNumber}>6</Typography>
                      </Box>
                    </Box>
                    <Box sx={StyledQuesionAndAnswerContainer}>
                      <Stack spacing="10px">
                        <Typography sx={StyledQustion}>
                          {questionsData[5]}
                        </Typography>
                        <Grid
                          rowSpacing={"6px"}
                          container
                          sx={SytledAnswerGrid}
                        >
                          {optionsList6}
                        </Grid>
                      </Stack>
                    </Box>
                  </Stack>
                </Stack>

                <Button
                  color="primaryNewDataPage"
                  type="submit"
                  style={StyledSubmitButton}
                  disabled={isSubmitting}
                >
                  <Typography
                    variant="body1"
                    sx={{ fontWeight: 700, color: "#FFFFFF" }}
                  >
                    Submit
                  </Typography>
                </Button>
              </Form>
              {/* <Box textAlign='center'><Button sx={StyledSubmitButton} onClick={handleClose}>Submit</Button></Box> */}
            </div>
          )}
        </Formik>
      </DialogContent>
      <DialogActions>
        {/* <Button onClick={props.handleClose}>Submit</Button> */}
      </DialogActions>
    </Dialog>
  );
};
