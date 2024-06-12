import React, { useEffect, useState } from "react";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import { colors, Typography } from "@mui/material";
import { COLORS, Images, HStack, Spacer, Topbar, BREAK } from "../core";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { alpha, styled } from "@mui/material/styles";
import Grid from "@mui/system/Unstable_Grid";
import { ChecklistEditDialog, optionsData } from "./ChecklistEditDialog.js";

import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import NativeSelect from "@mui/material/NativeSelect";
import InputBase from "@mui/material/InputBase";

export const ChecklistCalendar = () => {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const handleOpen = (date) => {
    setDialogOpen(true);
    setSelectedDate(date);
  };
  const handleClose = () => setDialogOpen(false);
  const currentDate = new Date();

  const [yearValue, setYearValue] = React.useState(currentDate.getFullYear());
  const [monthValue, setMonthValue] = React.useState(currentDate.getMonth());
  const [dateValue, setDateValue] = React.useState(currentDate.getDate());
  const [selectedDate, setSelectedDate] = React.useState(0);
  const numberOfDaysInTheSelectedMonth = new Date(
    yearValue,
    monthValue + 1,
    0
  ).getDate();
  const dayOfTheWeekOfTheFirstDateInTheSelectedMonth = new Date(
    yearValue,
    monthValue,
    1
  ).getDay();

  const offsetAmountForTheFirstDayInTheMonth =
    2 * dayOfTheWeekOfTheFirstDateInTheSelectedMonth;

  const handleMinusMonth = () => {
    return setMonthValue((prev) => {
      if (prev === 0) {
        setYearValue((prevYear) => prevYear - 1);
        return 11;
      } else {
        return prev - 1;
      }
    });
  };

  const handleAddMonth = () => {
    return setMonthValue((prev) => {
      if (prev === 11) {
        setYearValue((prevYear) => prevYear + 1);
        return 0;
      } else {
        return prev + 1;
      }
    });
  };
  const selectedMonth = new Date(yearValue, monthValue);
  const monthShortName = selectedMonth.toLocaleString("en-us", {
    month: "short",
  });

  const weekList = ["SUN", "MON", "TUE", "WED", "THR", "FRI", "SAT"];
  const dateList = Array(numberOfDaysInTheSelectedMonth)
    .fill()
    .map((_, i) => i + 1);

  const DateGridElement = styled(Button)({
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    padding: "2px 8.75px 10.28px",
    justifyContent: "flex-start",

    width: "64px",
    height: "64px",

    //background: "#115489",
    /* Default shadow */

    boxShadow: "0px 4px 4px rgba(193, 193, 193, 0.25)",
    borderRadius: "10px",
  });

  const DateGridIconContainer = styled(Box)({
    display: "flex",
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "center",
    width: "46.5px",
    padding: "0px 0px",
  });

  const AddButtonContainer = styled(Box)({
    display: "flex",
    flexDirection: "row",
    alignItems: "flex-start",
    //justifyContent: "center"
    padding: "0px 8.25px",
  });

  const LegendsCard = styled(Stack)({
    width: "373px",
    height: "507px",
    background: COLORS.WHITE,
    borderRadius: "20px",
  });

  const LegendIconContrainer = styled(Box)({
    height: "30px",
    width: "30px",
    flexShrink: "0",
    boxShadow: "0px 4px 4px rgba(193, 193, 193, 0.25)",
    borderRadius: "6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  });

  const NoDataLegendIconContrainer = styled(Box)({
    height: "30px",
    width: "30px",
    flexShrink: "0",
    filter: "drop-shadow(0px 1px 6px rgba(0, 0, 0, 0.25))",
    borderRadius: "6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  });

  const currentMonthStat = {
    1: { hydration: 1, sleep: 1, exercise: 5 },
    2: { hydration: 2, sleep: 3 },
    3: { hydration: 6, sleep: 4 },
    4: { hydration: 3, sleep: 1 },
    5: { hydration: 5, sleep: 3 },
    6: { hydration: 1, sleep: 1 },
    7: { hydration: 2, sleep: 3 },
    8: { hydration: 6, sleep: 4 },
    9: { hydration: 3, sleep: 1 },
    10: { hydration: 5, sleep: 3 },
    11: { hydration: 1, sleep: 1 },
    12: { hydration: 2, sleep: 3 },
    13: { hydration: 6, sleep: 4 },
    15: { hydration: 3, sleep: 1 },
    21: { hydration: 5, sleep: 3 },
    23: { hydration: 1, sleep: 1 },
    24: { hydration: 2, sleep: 3 },
    25: { hydration: 6, sleep: 4 },
    26: { hydration: 3, sleep: 1 },
  };

  // If the date is the first day of the month, should offset it.
  const renderDateIcon = (date, type, value) => {
    const level = `${type}Level${value}`;
    const levelIconName = `Level${value}Icon`;
    if (
      value === 0 &&
      date == dateValue &&
      selectedMonth.getFullYear() === currentDate.getFullYear() &&
      selectedMonth.getMonth() === currentDate.getMonth()
    ) {
      return (
        <Grid
          item
          xs={2}
          xsOffset={date === 1 ? offsetAmountForTheFirstDayInTheMonth : 0}
          key={date}
        >
          <DateGridElement
            color="noData"
            onClick={() => {
              handleOpen(date);
            }}
          >
            <Typography variant="body1" fontWeight={600} align="left">
              {date}
            </Typography>
            <AddButtonContainer>
              <img
                src={Images.calendarAddButton}
                width={"30px"}
                height={"30px"}
              />
            </AddButtonContainer>
          </DateGridElement>
        </Grid>
      );
    }
    if (value === 0) {
      return (
        <Grid
          item
          xs={2}
          xsOffset={date === 1 ? offsetAmountForTheFirstDayInTheMonth : 0}
          key={date}
        >
          <DateGridElement
            color="noData"
            onClick={() => {
              handleOpen(date);
            }}
          >
            <Typography variant="body1" fontWeight={600} align="left">
              {date}
            </Typography>
          </DateGridElement>
        </Grid>
      );
    }

    return (
      <Grid
        item
        xs={2}
        xsOffset={date === 1 ? offsetAmountForTheFirstDayInTheMonth : 0}
        key={date}
      >
        <DateGridElement
          color={level}
          onClick={() => {
            handleOpen(date);
          }}
        >
          <Typography
            width="25px"
            variant="body1"
            fontWeight={600}
            align="left"
          >
            {date}
          </Typography>
          <DateGridIconContainer>
            {type === "hydration" && (
              <img
                src={Images[type][levelIconName]}
                width={"20.5px"}
                height={"29.73px"}
              />
            )}
            {type === "sleep" && (
              <img
                src={Images[type][levelIconName]}
                width={"29px"}
                height={"30px"}
              />
            )}
            {type === "exercise" && (
              <img
                src={Images[type][levelIconName]}
                width={"39px"}
                height={"28px"}
              />
            )}
            {type === "socialinteraction" && (
              <img
                src={Images[type][levelIconName]}
                width={"38px"}
                height={"28px"}
              />
            )}
            {type === "energy" && (
              <img
                src={Images[type][levelIconName]}
                width={"17px"}
                height={"29px"}
              />
            )}
          </DateGridIconContainer>
        </DateGridElement>
      </Grid>
    );
  };

  const renderLegendsElements = (type, level, optionText) => {
    const typeLevel = `${type}Level${level}`;
    const levelIconName = `Level${level}Icon`;
    const color = `${typeLevel}.main`;
    return (
      <Stack
        direction="row"
        spacing={"25px"}
        marginRight={"80px"}
        alignItems={"center"}
      >
        {level === 0 ? (
          <NoDataLegendIconContrainer
            backgroundColor={COLORS.WHITE}
          ></NoDataLegendIconContrainer>
        ) : (
          <LegendIconContrainer backgroundColor={color}>
            <img
              src={Images[type][levelIconName]}
              width={"14.06px"}
              height={"20.39px"}
            />
          </LegendIconContrainer>
        )}
        <Typography variant="body1">{optionText}</Typography>
      </Stack>
    );
  };

  const BootstrapInput = styled(InputBase)(({ theme }) => ({
    "label + &": {
      marginTop: theme.spacing(3),
    },
    "& .MuiInputBase-input": {
      borderRadius: 4,
      position: "relative",
      backgroundColor: theme.palette.background.paper,
      border: "1px solid #ced4da",
      fontSize: 16,
      padding: "10px 26px 10px 12px",
      transition: theme.transitions.create(["border-color", "box-shadow"]),
      // Use the system font instead of the default Roboto font.
      fontFamily: [
        "-apple-system",
        "BlinkMacSystemFont",
        '"Segoe UI"',
        "Roboto",
        '"Helvetica Neue"',
        "Arial",
        "sans-serif",
        '"Apple Color Emoji"',
        '"Segoe UI Emoji"',
        '"Segoe UI Symbol"',
      ].join(","),
      "&:focus": {
        borderRadius: 4,
        borderColor: "#80bdff",
        boxShadow: "0 0 0 0.2rem rgba(0,123,255,.25)",
      },
    },
  }));
  const [checklistCategory, setChecklistCategory] = React.useState("hydration");
  const handleChange = (event) => {
    setChecklistCategory(event.target.value);
  };

  const StyledSelect = styled(Select)(() => ({
    "& .MuiSvgIcon-root": {
      color: "#3CBBB9",
    },
    "& .MuiSelect-select": {
      border: "1px solid #3CBBB9",
    },
  }));
  const optionsName = `${checklistCategory}`;
  const checklistCategoryCapitalizedInitials =
    checklistCategory.charAt(0).toUpperCase() + checklistCategory.slice(1);
  return (
    <div>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        marginBottom="19px"
      >
        <Typography fontWeight="700" fontSize="32px" lineHeight="44px">
          Daily Checklist
        </Typography>
        <FormControl sx={{ m: 1, width: "250px" }}>
          <StyledSelect
            // style={{border:"1px solid #3CBBB9"}}
            labelId="demo-customized-select-label"
            id="demo-customized-select"
            value={checklistCategory}
            onChange={handleChange}
            input={<BootstrapInput />}
          >
            <MenuItem value="hydration">Hydration</MenuItem>
            <MenuItem value="sleep">Sleep</MenuItem>
            <MenuItem value="exercise">Exercise</MenuItem>
            <MenuItem value="socialInteraction">Social Interaction</MenuItem>
            <MenuItem value="energy">Energy</MenuItem>
            {/* <MenuItem value="mood">Mood</MenuItem> */}
          </StyledSelect>
        </FormControl>
      </Stack>
      <Box sx={{ backgroundColor: "#FFE5BC", borderRadius: "30px" }}>
        <Stack
          padding="50px"
          direction="row"
          spacing={"103px"}
          alignItems="center"
          justifyContent="space-around"
        >
          <Box>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "558px",
              }}
            >
              <Stack
                direction="row"
                alignItems="flex-end"
                sx={{ marginBottom: "27px" }}
              >
                <img
                  src={Images.arrowLeft}
                  width="24px"
                  onClick={handleMinusMonth}
                />
                <Typography
                  sx={{ margin: "0 20px" }}
                  variant="h3"
                  fontWeight={600}
                  width={115}
                  align="center"
                >
                  {monthShortName} {yearValue}
                </Typography>
                <img
                  src={Images.arrowRight}
                  width="24px"
                  onClick={handleAddMonth}
                />
              </Stack>
              <Stack
                spacing="39px"
                direction="row"
                alignItems="center"
                justifyContent="flex-start"
                width="514px"
                height="22px"
                sx={{ marginBottom: "4px" }}
              >
                {weekList.map((day) => (
                  <Box width="40px" height="22px">
                    <Typography
                      variant="body1"
                      fontWeight={600}
                      color={COLORS.CHARCOAL}
                      align="center"
                    >
                      {day}
                    </Typography>
                  </Box>
                ))}
              </Stack>

              <Box height={"474px"} padding={"10px"}>
                <Grid container columns={14} spacing={"15px"}>
                  {dateList.map((date) => {
                    //console.log(currentMonthStat[date]);
                    console.log(checklistCategory);
                    if (
                      currentMonthStat[date] !== undefined &&
                      currentMonthStat[date][checklistCategory] !== undefined
                    ) {
                      return renderDateIcon(
                        date,
                        checklistCategory,
                        currentMonthStat[date][checklistCategory]
                      );
                    } else {
                      console.log("process");
                      return renderDateIcon(date, checklistCategory, 0);
                    }
                  })}
                </Grid>
              </Box>
            </Box>
          </Box>

          <LegendsCard
            spacing={"28px"}
            direction="column"
            alignItems="center"
            justifyContent="flex-start"
          >
            <Stack direction="row" spacing="13px" sx={{ m: "23px 0 0 0" }}>
              <img src={Images["hydration"]["LegendsTitleIcon"]} />
              <Typography variant="h4" lineHeight={"25px"}>
                {checklistCategoryCapitalizedInitials === "SocialInteraction"
                  ? "Social Interaction"
                  : checklistCategoryCapitalizedInitials}
              </Typography>
            </Stack>
            <Stack padding={"10px"} spacing="15px">
              {optionsData[optionsName]
                .slice(0)
                .reverse()
                .map((optionText, index) => {
                  return renderLegendsElements(
                    checklistCategory,
                    optionsData[optionsName].length - index,
                    optionText
                  );
                })}
              {renderLegendsElements(checklistCategory, 0, "No Data")}
            </Stack>
          </LegendsCard>
        </Stack>
        <ChecklistEditDialog
          open={dialogOpen}
          handleClose={handleClose}
          selectedDate={selectedDate}
          selectedMonthAndYear={selectedMonth}
        />
      </Box>
    </div>
  );
};
