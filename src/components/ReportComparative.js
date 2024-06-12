import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { COLORS, Images, HStack, Spacer, Topbar, BREAK } from "../core";
import { Vega } from "react-vega";

import Typography from "@mui/material/Typography";

import tagmeQuickImg from "../../public/asset/report/quick.png";
import tagmeOnlyImg from "../../public/asset/report/only.png";
import tagmeWhereImg from "../../public/asset/report/where.png";
import tagmeAgainImg from "../../public/asset/report/again.png";
import tagmeAllImg from "../../public/asset/report/all.png";
import Stack from "@mui/material/Stack";
import { ReportHeader, ReportBanner } from "./ReportHeader";

const tagmeImgMapping = new Map([
  ["TagMe Quick", tagmeQuickImg],
  ["TagMe Only", tagmeOnlyImg],
  ["TagMe Where", tagmeWhereImg],
  ["TagMe Again", tagmeAgainImg],
]);

const OverviewTextBoxLeft = styled.div`
  width: 45%;
  float: left;
`;

const OverviewTextBoxRight = styled.div`
  width: 50%;
  float: right;
`;

const EmptyBoxLeft = styled.div`
  width: 15%;
  margin-left: 100px;
  float: left;
`;

const EmptyBoxRight = styled.div`
  width: 50%;
  float: right;
  margin-right: 100px;
`;

const InnerTextBoxLeft = styled.div`
  width: 45%;
  float: left;
  line-height: 2.5;
  font-weight: 700;
  font-size: 18px;
`;

const InnerTextBoxRight = styled.div`
  width: 45%;
  float: right;
  line-height: 2.5;
  font-size: 18px;
`;

const DetailTextBox = styled.div`
  width: 100%;
  margin: auto;
`;

const StyledSummaryCard = styled.div`
  background-color: ${COLORS.WHITE};
  border-radius: 15px;
  height: auto;
  padding: 15px 30px;
  flex-direction: column;
  overflow: hidden;
  hr.solid {
    width: 100%;
    height: 5px;
    background-color: white;
  }
  img {
    width: 100%;
  }
  button {
    align-items: center;
    justify-content: center;
  }
  mark {
    background-color: ${COLORS.WHITE};
    font-weight: 700;
    color: ${COLORS.REPORT_TEXT_HIGHLIGHT};
  }
`;

const BulletPoint = styled.div`
   {
    height: 25px;
    width: 25px;
    background-color: #50e3c2;
    border-radius: 20%;
    float: left;
    display: table-cell;
    vertical-align: middle;
    transform: translate(0, 80%);
    background-clip: content-box;
  }
`;

const StyledDataCard = styled.div`
  height: auto;
  width: 100%;
  margin: ${({ bottom }) => (bottom ? "30px auto 0" : "30px auto")};
  border-radius: ${({ bottom }) => (bottom ? "15px 15px 0 0" : "15px")};
  box-sizing: border-box;
`;

const StyledProgressContainer = styled.div`
  width: 85%;
  margin: auto;
  height: 40px;
  border-radius: 15px 15px 0 0;
  background: #eee;
`;

const StyledProgressSecondaryContainer = styled.div`
  width: 85%;
  margin: auto;
  height: 15px;
  border-radius: 0 0 15px 15px;
  background: #eee;
`;

const ProgressTextBoxLeft = styled.div`
  width: 6%;
  float: left;
`;

const ProgressTextBoxRight = styled.div`
  width: 6%;
  float: right;
`;

const StyledProgress = styled.div`
  width: ${({ percentage }) => percentage};
  height: inherit;
  border-radius: 10px 0 0 0;
  border: 1px solid #eee;
  opacity: 0.8;
  background: linear-gradient(
    270deg,
    #4fb8b8 0%,
    #61ccca 0.01%,
    rgba(97, 204, 202, 0.45) 100%
  );
  box-shadow: 4px 0px 4px rgba(0, 0, 0, 0.5);
  border-radius: 15px 15px 15px 0px;
`;
const StyledProgressSecondary = styled.div`
  width: ${({ percentage }) => percentage};
  height: inherit;
  border-radius: 0 0 0 10px;
  background: linear-gradient(
    270deg,
    rgba(154, 72, 193, 0.5) 0%,
    rgba(110, 24, 149, 0.75) 0.01%,
    rgba(154, 72, 193, 0.4) 63.02%
  );
  box-shadow: 4px 0px 4px rgba(0, 0, 0, 0.5);
  border-radius: 0px 15px 15px 15px;
`;

const CognitiveSummaryItem = ({ type, gameName, current, history }) => (
  <DetailTextBox>
    <Typography
      sx={{
        fontWeight: 600,
        fontSize: 20,
        padding: "8px",
        color: "black",
        background: COLORS.REPORT_BUTTON_YELLOW_BG,
        borderRadius: "20px",
        display: "inline-block",
      }}
    >
      {type}
    </Typography>

    <ScoreBar
      gameName={gameName}
      type={type}
      percentage={current}
      history={history}
    />
  </DetailTextBox>
);

const CognitiveSummary = ({ cognitiveStats }) => {
  return (
    <StyledSummaryCard>
      <CognitiveSummaryItem
        type="Cognitive Speed"
        gameName="TagMe Quick"
        current={
          cognitiveStats.curr
            ? cognitiveStats.curr.participant_score_TagMeQuick
            : 0
        }
        history={
          cognitiveStats.prev
            ? cognitiveStats.prev.participant_score_TagMeQuick
            : 0
        }
      />

      <CognitiveSummaryItem
        type="Response Inhibition"
        gameName="TagMe Only"
        current={
          cognitiveStats.curr
            ? cognitiveStats.curr.participant_score_TagMeOnly
            : 0
        }
        history={
          cognitiveStats.prev
            ? cognitiveStats.prev.participant_score_TagMeOnly
            : 0
        }
      />

      <CognitiveSummaryItem
        type="Spatial Attention"
        gameName="TagMe Where"
        current={
          cognitiveStats.curr
            ? cognitiveStats.curr.participant_score_TagMeWhere
            : 0
        }
        history={
          cognitiveStats.prev
            ? cognitiveStats.prev.participant_score_TagMeWhere
            : 0
        }
      />

      <CognitiveSummaryItem
        type="Working Memory"
        gameName="TagMe Again"
        current={
          cognitiveStats.curr
            ? cognitiveStats.curr.participant_score_TagMeAgain
            : 0
        }
        history={
          cognitiveStats.prev
            ? cognitiveStats.prev.participant_score_TagMeAgain
            : 0
        }
      />
    </StyledSummaryCard>
  );
};

const ParticipantSummary = ({
  name,
  age,
  pnum,
  gamesPlayed,
  bestCog,
  worstCog,
}) => {
  if (!name) {
    return (
      <DataCard>
        <EmptyDataItem gameName="summary" />
        <Spacer y={200} />
      </DataCard>
    );
  }
  return (
    <div>
      <OverviewTextBoxLeft>
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: 20,
            padding: "8px",
            color: "black",
            background: COLORS.REPORT_BUTTON_YELLOW_BG,
            borderRadius: "20px",
            display: "inline-block",
          }}
        >
          Participant Info
        </Typography>
        <hr class="solid" />
        <InnerTextBoxLeft>
          <Stack direction="row">Name</Stack>
          <hr class="solid" />
          <Stack direction="row">Age Group</Stack>
          <hr class="solid" />
          <Stack direction="row">Participant Number</Stack>
        </InnerTextBoxLeft>
        <InnerTextBoxRight>
          <Stack direction="row">{name}</Stack>
          <hr class="solid" />
          <Stack direction="row">{age}</Stack>
          <hr class="solid" />
          <Stack direction="row">{pnum}</Stack>
        </InnerTextBoxRight>
      </OverviewTextBoxLeft>

      <OverviewTextBoxRight>
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: 20,
            padding: "8px",
            color: "black",
            background: COLORS.REPORT_BUTTON_YELLOW_BG,
            borderRadius: "20px",
            display: "inline-block",
          }}
        >
          Game Info
        </Typography>
        <hr class="solid" />
        <InnerTextBoxLeft>
          <Stack direction="row">Total Games Played</Stack>
          <hr class="solid" />
          <Stack direction="row">Best Cognitive Function</Stack>
          <hr class="solid" />
          <Stack direction="row">Area of Concern</Stack>
        </InnerTextBoxLeft>
        <InnerTextBoxRight>
          <Stack direction="row">{gamesPlayed}</Stack>
          <hr class="solid" />
          <Stack direction="row">{bestCog}</Stack>
          <hr class="solid" />
          <Stack direction="row">{worstCog}</Stack>
        </InnerTextBoxRight>
      </OverviewTextBoxRight>
    </div>
  );
};

const DataCardBottom = styled.div`
  background-color: ${COLORS.YELLOW_LIGHT};
  height: auto;
  border-radius: 0 0 15px 15px;
  width: 700px;
  padding: 10px;
  box-sizing: border-box;
  text-align: center;
  margin: 0 auto 30px;
`;

const DataCard = ({ children, title, bottom }) => {
  return (
    <>
      <StyledDataCard bottom={bottom}>{children}</StyledDataCard>
      {bottom && <DataCardBottom>{bottom}</DataCardBottom>}
    </>
  );
};

const FeedbackString = ({ curr, prev }) => {
  if (curr < prev) {
    return (
      <Typography align="center" sx={{ fontWeight: 500, fontSize: 20 }}>
        &#128315; You scored {parseInt(prev) - parseInt(curr)}%{" "}
        <mark>lower</mark> than the previous month.
      </Typography>
    );
  } else if (curr == prev) {
    return (
      <Typography align="center" sx={{ fontWeight: 500, fontSize: 20 }}>
        &#128077; Your score is consistent with the previous monthly average.
      </Typography>
    );
  } else {
    return (
      <Typography align="center" sx={{ fontWeight: 500, fontSize: 20 }}>
        &#128314; You scored {parseInt(curr) - parseInt(prev)}%{" "}
        <mark>higher</mark> than the previous month.
      </Typography>
    );
  }
};

const EmptyDataItem = ({ gameName, type }) => {
  if (gameName == "summary") {
    return (
      <div>
        <EmptyBoxLeft>
          <Stack>
            <Stack direction="row">
              <img src={tagmeAllImg} />
            </Stack>
          </Stack>
        </EmptyBoxLeft>

        <EmptyBoxRight>
          <Typography
            float="right"
            sx={{
              fontFamily: "Open Sans",
              fontStyle: "normal",
              fontWeight: 600,
              fontSize: "22px",
              lineHeight: "33px",
              color: "black",
            }}
          >
            Please specify a <mark>LTC</mark> and{" "}
            <mark>participant number</mark> to access the full performance
            report.
          </Typography>
        </EmptyBoxRight>
      </div>
    );
  }
  return (
    <div>
      <EmptyBoxLeft>
        <Stack>
          <Stack direction="row">
            <img src={tagmeImgMapping.get(gameName)} />
          </Stack>
        </Stack>
      </EmptyBoxLeft>

      <EmptyBoxRight>
        <Typography
          float="right"
          sx={{
            fontFamily: "Open Sans",
            fontStyle: "normal",
            fontWeight: 600,
            fontSize: "22px",
            lineHeight: "33px",
            color: "black",
          }}
        >
          We do not have enough data yet to measure your performance.
          <br />
          <br />
          Please play more <mark>{gameName}</mark> to evaluate your{" "}
          <mark>{type}</mark>!
        </Typography>
      </EmptyBoxRight>
    </div>
  );
};

const ScoreBar = ({ percentage, history, gameName, type }) => {
  console.log("syin", percentage, history);
  if (!percentage || !history || percentage == 0 || history == 0) {
    return (
      <DataCard>
        <EmptyDataItem gameName={gameName} type={type} />
        <Spacer y={200} />
      </DataCard>
    );
  }

  percentage = percentage + "%";
  history = history + "%";

  return (
    <DataCard>
      {/* <ProgressTextBoxLeft>
          <Typography sx={{ fontWeight: 500, fontSize: 20}}> Low Score </Typography>
        </ProgressTextBoxLeft>

        <ProgressTextBoxRight>
          <Typography sx={{ fontWeight: 500, fontSize: 20}}> High Score </Typography>
        </ProgressTextBoxRight> */}

      <Typography
        align="center"
        sx={{
          fontFamily: "Open Sans",
          fontStyle: "normal",
          fontWeight: 600,
          fontSize: "46px",
          lineHeight: "33px",
          alignItems: "center",
          textAlign: "center",
          color: COLORS.REPORT_TEXT_HIGHLIGHT,
        }}
      >
        {percentage}
      </Typography>
      <Spacer y={25} />

      <StyledProgressContainer>
        <StyledProgress
          percentage={percentage}
          display="inline"
          position="absolute"
        >
          {/* <Typography sx={{ fontWeight: 600, paddingTop:1, paddingRight:1, fontSize: 20, float: "right", display:"inline-block", color:"black"}}> You: {percentage.slice(0, -1)} </Typography> */}
        </StyledProgress>
      </StyledProgressContainer>

      <StyledProgressSecondaryContainer>
        <StyledProgressSecondary
          percentage={history}
          display="inline"
          position="absolute"
        >
          {/* <Typography sx={{fontWeight: 600, paddingTop:1, paddingRight:1, float:"right", fontSize: 20, color:"#330063", display:"inline-block"}}> Previous: {history.slice(0, -1)} </Typography> */}
        </StyledProgressSecondary>
      </StyledProgressSecondaryContainer>

      <Spacer y={20} />
      <Typography
        align="center"
        sx={{
          fontFamily: "Open Sans",
          fontStyle: "normal",
          fontWeight: 600,
          fontSize: "22px",
          lineHeight: "33px",
          alignItems: "center",
          textAlign: "center",
          color: "#6E1895",
        }}
      >
        Last month it was {history}.
      </Typography>

      <Spacer y={20} />
      <FeedbackString curr={percentage} prev={history} />

      <Spacer y={8} />
    </DataCard>
  );
};

const SummaryCard = ({ cognitiveStats }) => (
  <StyledSummaryCard>
    <BulletPoint />

    <Typography sx={{ fontWeight: 600, fontSize: 25, lineHeight: 2.5 }}>
      &nbsp;&nbsp;Summary
    </Typography>

    <ParticipantSummary
      name={cognitiveStats.pname}
      age={cognitiveStats.age_group}
      pnum={cognitiveStats.pnum}
      gamesPlayed={cognitiveStats.num_games}
      bestCog={cognitiveStats.best_function}
      worstCog={cognitiveStats.worst_function}
    />
    <Spacer y={10} x={10} />
  </StyledSummaryCard>
);

const ComparativeCard = ({ cognitiveStats }) => (
  <StyledSummaryCard>
    <BulletPoint />

    <Typography sx={{ fontWeight: 600, fontSize: 25, lineHeight: 2.5 }}>
      &nbsp;&nbsp;Cognitive Functions
    </Typography>

    <CognitiveSummary cognitiveStats={cognitiveStats} />
    <Spacer y={10} x={10} />
  </StyledSummaryCard>
);

export const ReportComparative = ({ cognitiveStats }) => {
  return (
    <div>
      <ReportHeader
        title="BrainTagger Comparative Report"
        subtitle="Q3 2022"
        date="September 2022"
      />

      <Spacer y={20} />

      <SummaryCard cognitiveStats={cognitiveStats} />

      <Spacer y={20} />

      <ComparativeCard cognitiveStats={cognitiveStats} />

      <Spacer y={20} />
    </div>
  );
};
