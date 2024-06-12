import React, { useEffect, useState } from "react";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import { Typography } from "@mui/material";
import { COLORS, Images, HStack, Spacer, Topbar, BREAK } from "../core";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { alpha, styled } from "@mui/material/styles";
import { ChecklistCalendar } from "./ChecklistCalendar";
import { ResultsChart } from "./ResultsChart";

const SelectedButton = styled(Button)({
  display: "flex",
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  gap: "20px",
  width: "345px",
  height: "63px",
  //padding: "14px 110px",
  // background:
  //   "linear-gradient(0deg, rgba(107, 212, 219, 0.2), rgba(107, 212, 219, 0.2)), #FFFFFF",
  boxShadow: "0px 4px 4px rgba(193, 193, 193, 0.25)",
  borderRadius: "15px",
});

const UnselectedButton = styled(Button)({
  display: "flex",
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  gap: "20px",
  width: "345px",
  height: "63px",
  background: "#FFFFFF",
  boxShadow: "0px 4px 4px rgba(193, 193, 193, 0.25)",
  borderRadius: "15px",
});

export const DataSelector = () => {
  const [selector, setSelector] = React.useState(1);

  return (
    <Box>
      <Stack
        justifyContent="space-around"
        direction="row"
        alignItems="center"
        marginTop={"25px"}
        marginBottom="30px"
      >
        {selector == 1 ? (
          <SelectedButton
            color="primaryNewDataPage"
            onClick={() => {
              setSelector(1);
            }}
          >
            <img src={Images.selectedResultsSelectorIcon} />
            <Typography variant="h3" fontWeight={600}>
              Results
            </Typography>
          </SelectedButton>
        ) : (
          <UnselectedButton
            color="quaternary"
            onClick={() => {
              setSelector(1);
            }}
          >
            <img src={Images.unselectedResultsSelectorIcon} />
            <Typography variant="h3" fontWeight={600}>
              Results
            </Typography>
          </UnselectedButton>
        )}
        {selector == 2 ? (
          <SelectedButton
            color="primaryNewDataPage"
            onClick={() => {
              setSelector(2);
            }}
          >
            <img src={Images.selectedChecklistSelectorIcon} />
            <Typography variant="h3" fontWeight={600}>
              Checklist
            </Typography>
          </SelectedButton>
        ) : (
          <UnselectedButton
            color="quaternary"
            onClick={() => {
              setSelector(2);
            }}
          >
            <img src={Images.unselectedChecklistSelectorIcon} />
            <Typography variant="h3" fontWeight={600}>
              Checklist
            </Typography>
          </UnselectedButton>
        )}
      </Stack>

      {selector == 1 ? <ResultsChart /> : <ChecklistCalendar />}
    </Box>
  );
};
