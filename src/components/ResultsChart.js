import React from "react";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import { Typography } from "@mui/material";
import { COLORS } from "../core";
import { styled } from "@mui/material/styles";
// import { hydrationOptionsData } from "./ChecklistNotification";
import ReactEcharts from "echarts-for-react";
import { NonPremiumNotice } from "./ReportHeader";
import { DropDownList } from "@progress/kendo-react-dropdowns";

const hydrationOptionsData = [
  "Less than 1 cup",
  "3-6 cups",
  "6 - 9 cups",
  "9-12 cups",
  "12-15 cups",
  "More Than 15 cups",
];

export const ResultsChart = ({ isPremium }) => {
  const LegendsCard = styled(Stack)({
    width: "250px",
    height: "350px",
    background: "#E5E5E5",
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

  const renderLegendsElements = (type, level, optionText) => {
    const hydrationLevel = `hydrationLevel${level}`;
    const levelIconName = `Level${level}Icon`;
    const color = `${hydrationLevel}.main`;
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
          <LegendIconContrainer backgroundColor={color}></LegendIconContrainer>
        )}
        <Typography variant="body1">{optionText}</Typography>
      </Stack>
    );
  };

  const resultsLegend = [
    ">25% less error",
    "10-25% less error",
    "within 10% error",
    "10-25% more error",
    ">25% more error",
  ];

  const option = {
    xAxis: {
      type: "category",
      data: ["Aug", "Sep", "Oct", "Nov"],
      fontSize: 20,
      axisLabel: { fontSize: "20" },
    },
    yAxis: {
      type: "value",
      axisLine: { show: true },
      splitLine: {
        show: false,
      },
      axisLabel: { fontSize: "20" },
    },
    series: [
      {
        data: [35, 50, 75, 58],
        type: "bar",
        barWidth: "30%",
        label: {
          show: true,
          position: "top",
          fontSize: 20,
        },
        itemStyle: {
          emphasis: {
            barBorderRadius: [5, 5],
          },
          normal: {
            barBorderRadius: [5, 5, 0, 0],
          },
        },
      },
    ],
  };
  return (
    <div>
      <Box
        sx={{
          borderRadius: "30px",
          height: "500px",
        }}
      >
        <form style={{ paddingLeft: "15%", paddingTop: "5%" }}>
          <b style={{ fontSize: "20px" }}>Function</b>
          <DropDownList
            data={[
              "Cognitive Speed",
              "Response Inhibition",
              "Spatial Attention",
              "Working Memory",
            ]}
            defaultValue={"Cognitive Speed"}
            // onChange={}
            style={{
              fontSize: "20px",
              padding: "0 0 0 10px",
            }}
          />
        </form>

        {isPremium ? (
          <Stack direction="row">
            <ReactEcharts
              style={{
                height: "450%",
                width: "80%",
                paddingLeft: "11%",
                borderRadius: "5px 5px 0px 0px",
              }}
              option={option}
            />
          </Stack>
        ) : (
          <NonPremiumNotice />
        )}
      </Box>
    </div>
  );
};
