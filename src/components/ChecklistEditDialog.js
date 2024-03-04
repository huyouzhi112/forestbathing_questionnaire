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
import FormLabel from "@mui/material/FormLabel";

export const optionsData = {
  hydration: [
    "Less than 1 cup",
    "3-6 cups",
    "6 - 9 cups",
    "9-12 cups",
    "12-15 cups",
    "More Than 15 cups",
  ],
  sleep: [
    "Less than 6 hours",
    "6-8 hours",
    "8 - 10 hours",
    "More than 10 hours",
  ],
  exercise: [
    "0 - 15 minutes",
    "15 - 30 minutes",
    "30 - 45 minutes",
    "45 - 60 minutes",
    "More than an hour",
  ],
  socialInteraction: [
    "0 - 15 minutes",
    "15 - 30 minutes",
    "30 - 45 minutes",
    "45 - 60 minutes",
    "More than an hour",
  ],
  mood: ["Sad", "Somewhat sad", "Neutral", "Somewhat happy", "Happy"],
  energy: [
    "Tired",
    "Somewhat tired",
    "Neutral",
    "Somewhat energetic",
    "Energetic",
  ],
};

const questionsData = [
  "How many cups of water did you drink today?",
  "How many hours of sleep have you had today?",
  "How many minutes of exercise have you gotten today?",
  "How many minutes of social interaction have you had today?",
  "Rate your happiness level of the day:",
  "Rate your energy level of the day:",
];

const IndexIconAndQuestionAndAnswerContainer = ({
  name,
  index,
  backgroundTheme,
  question,
  options,
  columns,
  radioLabelPostion,
}) => {
  let backgroundColor = COLORS.WHITE;
  if (backgroundTheme === "grey") {
    backgroundColor = COLORS.BACKGROUND;
  }
  return (
    <Stack
      direction="row"
      spacing="7px"
      sx={{
        backgroundColor: backgroundColor,
        padding: "10px 15px",
        borderRadius: "10px",
      }}
    >
      <IndexIcon index={index} />
      <QuestionAndAnswerContainer
        name={name}
        index={index}
        question={question}
        options={options}
        columns={columns}
        radioLabelPostion={radioLabelPostion}
      />
    </Stack>
  );
};

const IndexIcon = ({ index }) => {
  return (
    <Box
      sx={{
        padding: "0px",
        width: "24px",
        height: "24px",
        gap: "11px",
        textAlign: "center",
        color: COLORS.BLUE,
        boxSizing: "border-box",
        border: "1px solid",
        borderRadius: "30px",
        alignItems: "center",
      }}
    >
      <Typography
        sx={{ width: "10px", height: "22px", padding: "0px 6px" }}
        variant="body1"
      >
        {index}
      </Typography>
    </Box>
  );
};

const QuestionAndAnswerContainer = ({
  name,
  index,
  question,
  options,
  columns,
  radioLabelPostion,
}) => {
  return (
    <FormControl sx={{ gap: "10px", width: "600px" }}>
      <FormLabel sx={{ color: COLORS.CHARCOAL }}>
        <Typography variant="body1">{question}</Typography>
      </FormLabel>
      <MyRadioGroup
        name={name}
        options={options}
        columns={columns}
        radioLabelPostion={radioLabelPostion}
      />
    </FormControl>
  );
};

export const ChecklistEditDialog = (props) => {
  let currentDateString = props.selectedMonthAndYear.toLocaleString("en-US", {
    month: "long",
  });
  currentDateString =
    currentDateString +
    " " +
    props.selectedDate +
    ", " +
    props.selectedMonthAndYear.getFullYear();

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
      <DialogTitle sx={{ padding: "0 0 15px 0" }}>
        <Typography color={COLORS.CHARCOAL} variant={"checklistTitle"}>
          Complete Checklist
        </Typography>
        <Typography variant={"h4"} sx={{ color: "#787878" }}>
          {currentDateString}
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ padding: "0" }}>
        <Formik
          initialValues={{
            hydration: "",
            sleep: "",
            exercise: "",
            socialInteraction: "",
            mood: "",
            energy: "",
          }}
          onSubmit={(values, { setSubmitting }) => {
            setTimeout(() => {
              alert(JSON.stringify(values, null, 2));
              setSubmitting(false);
            }, 400);
          }}
        >
          <Form>
            <Stack
              color={COLORS.CHARCOAL}
              spacing={"10px"}
              sx={{ padding: "0 0 25px 0" }}
            >
              <IndexIconAndQuestionAndAnswerContainer
                name="hydration"
                index={1}
                backgroundTheme="grey"
                question={questionsData[0]}
                options={optionsData.hydration}
                columns={3}
                radioLabelPostion="end"
              />
              <IndexIconAndQuestionAndAnswerContainer
                name="sleep"
                index={2}
                backgroundTheme="light"
                question={questionsData[1]}
                options={optionsData.sleep}
                columns={3}
                radioLabelPostion="end"
              />
              <IndexIconAndQuestionAndAnswerContainer
                name="exercise"
                index={3}
                backgroundTheme="grey"
                question={questionsData[2]}
                options={optionsData.exercise}
                columns={3}
                radioLabelPostion="end"
              />
              <IndexIconAndQuestionAndAnswerContainer
                name="socialInteraction"
                index={4}
                backgroundTheme="light"
                question={questionsData[3]}
                options={optionsData.socialInteraction}
                columns={3}
                radioLabelPostion="end"
              />
              <IndexIconAndQuestionAndAnswerContainer
                name="mood"
                index={5}
                backgroundTheme="grey"
                question={questionsData[4]}
                options={optionsData.mood}
                columns={5}
                radioLabelPostion="bottom"
              />
              <IndexIconAndQuestionAndAnswerContainer
                name="energy"
                index={6}
                backgroundTheme="light"
                question={questionsData[5]}
                options={optionsData.energy}
                columns={5}
                radioLabelPostion="bottom"
              />
            </Stack>
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <Button
                color="primaryNewDataPage"
                variant="contained"
                type="submit"
                sx={{ padding: "8px 21px" }}
              >
                <Typography variant="checklistButton">Submit</Typography>
              </Button>
            </Box>
          </Form>
        </Formik>
      </DialogContent>
    </Dialog>
  );
};
