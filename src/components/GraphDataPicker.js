import React, { useState } from "react";
import { styled } from "@mui/system";
import Box from "@mui/material/Box";
import { VStack, HStack } from "../core";
import {
  TriangleLeftIcon,
  TriangleRightIcon,
} from "../../public/asset/icons/Icons.jsx";

const buttonSize = "30px";

const StyledTriangleLeftIcon = styled(TriangleLeftIcon)(
  ({ theme, fill, disable }) => ({
    fill: fill ? fill : theme.palette.primary.main,
    opacity: disable ? 0.5 : 1,
    transform: disable ? "scale(0.9)" : "scale(1)",

    width: buttonSize,
    height: buttonSize,

    transition: "all 0.1s ease-in-out",

    "&:hover": disable
      ? {}
      : {
          cursor: "pointer",
          transform: "scale(0.9)",
        },
  })
);

const StyledTriangleRightIcon = styled(TriangleRightIcon)(
  ({ theme, fill, disable }) => ({
    fill: fill ? fill : theme.palette.primary.main,
    opacity: disable ? 0.5 : 1,
    transform: disable ? "scale(0.9)" : "scale(1)",

    width: buttonSize,
    height: buttonSize,

    transition: "all 0.1s ease-in-out",

    "&:hover": disable
      ? {}
      : {
          cursor: "pointer",
          transform: "scale(0.9)",
        },
  })
);

const TimeframeSelectorButton = styled(Box)(({ theme, buttonColor }) => ({
  borderRadius: "16px",
  padding: "0 5px 3px 5px",

  "&.selected": {
    background: buttonColor ? buttonColor : theme.palette.primary.main,
  },

  "&:hover": {
    cursor: "pointer",

    "&.unselected": {
      background: buttonColor
        ? `${buttonColor}80`
        : `${theme.palette.primary.main}80`,
    },
  },
}));

const GraphDataPicker = ({
  color,
  selectedType,
  chosenTimeframe,
  onTimeframeTypeChange,
  onWeekChange,
  onMonthChange,
  onYearChange,
  disableLeftBtn = false,
  disableRightBtn = false,
}) => {
  return (
    <VStack alignment="center" style={{ width: "60%", fontSize: "20px" }}>
      <HStack
        style={{
          marginBottom: "5px",
        }}
      >
        <StyledTriangleLeftIcon
          fill={color}
          disable={!disableLeftBtn}
          onClick={() => {
            if (selectedType === "week") {
              onWeekChange(-1);
            } else if (selectedType === "month") {
              onMonthChange(-1);
            } else if (selectedType === "year") {
              onYearChange(-1);
            }
          }}
        />
        {chosenTimeframe}
        <StyledTriangleRightIcon
          fill={color}
          disable={!disableRightBtn}
          onClick={() => {
            if (selectedType === "week") {
              onWeekChange(1);
            } else if (selectedType === "month") {
              onMonthChange(1);
            } else if (selectedType === "year") {
              onYearChange(1);
            }
          }}
        />
      </HStack>

      <HStack alignment="center" justification="space-between">
        <TimeframeSelectorButton
          onClick={() => onTimeframeTypeChange("week")}
          className={selectedType === "week" ? "selected" : "unselected"}
          buttonColor={color}
        >
          week
        </TimeframeSelectorButton>
        <TimeframeSelectorButton
          onClick={() => onTimeframeTypeChange("month")}
          className={selectedType === "month" ? "selected" : "unselected"}
          buttonColor={color}
        >
          month
        </TimeframeSelectorButton>
        <TimeframeSelectorButton
          onClick={() => onTimeframeTypeChange("year")}
          className={selectedType === "year" ? "selected" : "unselected"}
          buttonColor={color}
        >
          year
        </TimeframeSelectorButton>
      </HStack>
    </VStack>
  );
};

export default GraphDataPicker;
