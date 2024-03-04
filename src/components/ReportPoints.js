import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { COLORS, Images, HStack, Spacer, Topbar, BREAK } from "../core";
import { Vega } from "react-vega";

import Typography from "@mui/material/Typography";
import styles from "data.module.css";

import tagmeQuickImg from "../../public/asset/report/quick.png";
import tagmeOnlyImg from "../../public/asset/report/only.png";
import tagmeWhereImg from "../../public/asset/report/where.png";
import tagmeAgainImg from "../../public/asset/report/again.png";
import tagmeAllImg from "../../public/asset/report/all.png";
import reportPointImg from "../../public/asset/report/reportpoints.png";
import gameStatsImg from "../../public/asset/report/playstats.png";
import Stack from "@mui/material/Stack";
import {
  ReportHeader,
  ReportBanner,
  ReportIntro,
  SectionIntro,
  CollapseTitle,
} from "./ReportHeader";
import Collapsible from "react-collapsible";
import { ResultsChart } from "./ResultsChart";
import { colors } from "@mui/material";

const tagmeImgMapping = new Map([
  ["TagMe Quick", tagmeQuickImg],
  ["TagMe Only", tagmeOnlyImg],
  ["TagMe Where", tagmeWhereImg],
  ["TagMe Again", tagmeAgainImg],
]);

const StyledSummaryCard = styled.div`
  border-radius: 15px;
  height: auto;
  green-hl {
    font-weight: 700;
    color: ${COLORS.REPORT_TEXT_HIGHLIGHT};
  }
  purple-hl {
    font-weight: 700;
    color: ${COLORS.REPORT_TEXT_HIGHLIGHT_PURPLE};
  }
`;

const StyledPointsCard = styled.div`
  margin: auto;
  height: auto;
  width: 60%;
  align-items: center;
  text-align: center;
  img {
    margin: auto 0;
    height: 60px;
    width: 120px;
    padding: 10px;
  }
`;

const StyledStatsCard = styled.div`
  margin: auto;
  height: auto;
  width: 80%;
  align-items: center;
  text-align: center;
`;

const StyledStatsElement = styled.div`
  margin: auto;
  height: 175px;
  width: 175px;
  align-items: center;
  text-align: center;
  img {
    margin: auto 0;
    height: 50px;
    width: 50px;
    padding: 10px;
  }
`;

const StyledCount = styled.div`
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 600;
  font-size: 90px;
  line-height: 163px;
  align-items: center;
  text-align: center;
  padding: 10px;
  color: ${({ color }) => color};
`;

const StyledCountUnit = styled.div`
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 600;
  font-size: 37px;
  line-height: 50px;
  align-items: center;
  text-align: center;
  display: flex;
  padding: 10px;
  color: ${({ color }) => color};
`;

const StyledElementCount = styled.div`
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 600;
  font-size: 48px;
  line-height: 65px;
  align-items: center;
  text-align: center;
  padding: 10px;
  color: ${COLORS.REPORT_TEXT_HIGHLIGHT_PURPLE};
`;

const StyledElementUnit = styled.div`
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 600;
  font-size: 20px;
  line-height: 27px;
  align-items: center;
  text-align: center;
  display: flex;
  padding: 10px;
  color: ${COLORS.BLACK};
`;

const StyledDescriptionText = styled.div`
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 400;
  font-size: 22px;
  line-height: 36px;
  text-align: center;
  padding: 20px;
`;

const StyledProgressContainer = styled.div`
  width: 80%;
  margin: auto;
  height: 40px;
  border-radius: 20px;
  background: #eee;
`;

const StyledProgress = styled.div`
  width: ${({ percentage }) => percentage};
  height: inherit;
  border: 1px solid #eee;
  opacity: 0.8;
  background: linear-gradient(
    270deg,
    #4fb8b8 0%,
    #61ccca 0.01%,
    rgba(97, 204, 202, 0.45) 100%
  );
  box-shadow: 4px 0px 4px rgba(0, 0, 0, 0.5);
  border-radius: 20px;
`;

const StatsElement = ({ image, count, unit }) => (
  <StyledStatsElement>
    <img src={image} />
    <Stack direction="row">
      <StyledElementCount color={COLORS.REPORT_TEXT_HIGHLIGHT_PURPLE}>
        {" "}
        {count}{" "}
      </StyledElementCount>
      <StyledElementUnit color={COLORS.BLACK}> {unit} </StyledElementUnit>
    </Stack>
  </StyledStatsElement>
);

const PointsCard = ({}) => (
  <StyledSummaryCard>
    <StyledPointsCard>
      <Stack direction="row" padding="0 0 0 120px">
        <img src={Images.coin} />
        <StyledCount color={COLORS.REPORT_TEXT_HIGHLIGHT}> 157 </StyledCount>
        <StyledCountUnit color={COLORS.REPORT_TEXT_HIGHLIGHT}>
          {" "}
          points{" "}
        </StyledCountUnit>
      </Stack>

      <StyledProgressContainer>
        <StyledProgress
          percentage={"50%"}
          display="inline"
          position="absolute"
        />
      </StyledProgressContainer>

      <StyledDescriptionText>
        Collect <green-hl>143 more points</green-hl> until you get{" "}
        <purple-hl>1 month free subscription! </purple-hl> <br />
        With the <green-hl>Premium subscription</green-hl>, you are earning{" "}
        <purple-hl>2 points</purple-hl> every day you log in! <br />
        Keep playing more BrainTagger to collect points. You can also get{" "}
        <purple-hl>extra bonus points</purple-hl> for playing a{" "}
        <purple-hl>larger variety of games</purple-hl> or for{" "}
        <purple-hl>more consecutive days</purple-hl>!
      </StyledDescriptionText>
    </StyledPointsCard>
  </StyledSummaryCard>
);

const StatsCard = ({}) => (
  <StyledSummaryCard>
    <StyledStatsCard>
      <Stack direction="row" padding="0 0 0 300px">
        <StyledCount color={COLORS.REPORT_TEXT_HIGHLIGHT_PURPLE}>
          {" "}
          400{" "}
        </StyledCount>
        <StyledCountUnit color={COLORS.REPORT_TEXT_HIGHLIGHT_PURPLE}>
          {" "}
          days <br /> total{" "}
        </StyledCountUnit>
      </Stack>
      <Stack direction="row">
        <StatsElement image={Images.smileFace} count="331" unit="times" />
        <StatsElement image={Images.clock} count="29" unit="hours" />
        <StatsElement image={Images.gamepad} count="5" unit="unique games" />
        <StatsElement image={Images.calendar} count="12" unit="day streak" />
      </Stack>
    </StyledStatsCard>
  </StyledSummaryCard>
);

const getDonutSpec = (donutData) => {
  return {
    width: 400,
    height: 400,
    autosize: "pad",
    actions: "false",
    resize: true,
    signals: [
      { name: "startAngle", value: 0 },
      { name: "endAngle", value: 6.29 },
      { name: "padAngle", value: 0 },
      { name: "sort", value: true },
      { name: "strokeWidth", value: 2 },
      {
        name: "selected",
        value: "",
        on: [{ events: "mouseover", update: "datum" }],
      },
    ],
    data: [
      {
        name: "table",
        values: donutData,
        transform: [
          {
            type: "pie",
            field: "count",
            startAngle: { signal: "startAngle" },
            endAngle: { signal: "endAngle" },
            sort: { signal: "sort" },
          },
        ],
      },
    ],
    legends: [
      {
        fill: "color",
        title: "",
        titleFontSize: { value: 14 },
        orient: "bottom",
        padding: { value: 10 },
        encode: {
          symbols: { enter: { fillOpacity: { value: 1 } } },
          legend: {
            update: {
              x: {
                signal:
                  "(width / 2) + if(selected && selected.category === datum.category, if(width >= height, height, width) / 2 * 1.1 * 0.8, if(width >= height, height, width) / 2 * 0.8)",
                offset: 20,
              },
              y: { signal: "(height / 2)", offset: -50 },
            },
          },
        },
        labelFontSize: { value: 20 },
        labelLimit: 300,
      },
    ],
    scales: [
      { name: "color", type: "ordinal", range: { scheme: "category20" } },
    ],
    marks: [
      {
        type: "arc",
        from: { data: "table" },
        encode: {
          enter: {
            fill: { scale: "color", field: "category" },
            x: { signal: "width / 2" },
            y: { signal: "height / 2" },
          },
          update: {
            startAngle: { field: "startAngle" },
            endAngle: { field: "endAngle" },
            padAngle: {
              signal:
                "if(selected && selected.category === datum.category, 0.015, 0.015)",
            },
            innerRadius: {
              signal:
                "if(selected && selected.category === datum.category, if(width >= height, height, width) / 2 * 0.45, if(width >= height, height, width) / 2 * 0.5)",
            },
            outerRadius: {
              signal:
                "if(selected && selected.category === datum.category, if(width >= height, height, width) / 2 * 1.05 * 0.8, if(width >= height, height, width) / 2 * 0.8)",
            },
            opacity: {
              signal:
                "if(selected && selected.category !== datum.category, 1, 1)",
            },
            stroke: { signal: "scale('color', datum.category)" },
            strokeWidth: { signal: "strokeWidth" },
            fillOpacity: {
              signal:
                "if(selected && selected.category === datum.category, 0.8, 0.8)",
            },
          },
        },
      },
      {
        type: "text",
        encode: {
          enter: { fill: { value: "#525252" }, text: { value: "" } },
          update: {
            opacity: { value: 1 },
            x: { signal: "width / 2" },
            y: { signal: "height / 2" },
            align: { value: "center" },
            baseline: { value: "middle" },
            fontSize: { signal: "if(width >= height, height, width) * 0.05" },
          },
        },
      },
      {
        name: "mark_count",
        type: "text",
        from: { data: "table" },
        encode: {
          enter: {
            text: {
              signal:
                "if(datum['endAngle'] - datum['startAngle'] < 0.3, '', datum['count'])",
            },
            x: { signal: "if(width >= height, height, width) / 2" },
            y: { signal: "if(width >= height, height, width) / 2" },
            radius: {
              signal:
                "if(selected && selected.category === datum.category, if(width >= height, height, width) / 2 * 1.05 * 0.65, if(width >= height, height, width) / 2 * 0.65)",
            },
            theta: { signal: "(datum['startAngle'] + datum['endAngle'])/2" },
            fill: { value: "#FFFFFF" },
            fontSize: { value: 16 },
            align: { value: "center" },
            baseline: { value: "middle" },
          },
        },
      },
    ],
  };
};

const FavouriteGraph = (donutData) => {
  return (
    <div>
      <div className={styles.stats_center}>
        <Vega spec={getDonutSpec(donutData)} actions={false} />
      </div>
    </div>
  );
};

export const ReportPoints = ({ cognitiveStats, userData }) => {
  console.log("syin888", userData.favouriteGameData);
  return (
    <div>
      <ReportIntro title="Your Bonus Points" />

      <Spacer y={10} />

      <PointsCard />

      <Spacer y={50} />

      <SectionIntro title="You have played..." />

      <StatsCard />

      <Spacer y={50} />

      <SectionIntro title="Your Favourite Games" />

      {FavouriteGraph(
        userData.favouriteGameData !== undefined
          ? userData.favouriteGameData
          : []
      )}
    </div>
  );
};
