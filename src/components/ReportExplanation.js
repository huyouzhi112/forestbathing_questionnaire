import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { COLORS, Images, HStack, Spacer, Topbar, BREAK } from "../core";

import Typography from "@mui/material/Typography";

import Stack from "@mui/material/Stack";
import { ReportHeader, ReportBanner } from "./ReportHeader";

const demoIntro =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi.";
const cogScoreIntro =
  "Cognitive score is a combined measurement of reaction time and accuracy. It is measured in percentile, indicating your comparative ranking among all BrainTagger users.";
const rtIntro =
  "Reaction time is defined as the time interval between the presence of mole and the user's response through input device like button box or keyboard.";
const accIntro =
  "Accuracy is measured by the percentage of correct reactions users made: (Correct Hit + Correct Rejection) / All Reations";
const faIntro =
  "False alarm is the type of reaction where player makes a hit, but the target mole is absent.";
const chIntro =
  "Correct hit is the type of reaction where player makes a hit, and the target mole is present.";
const crIntro =
  "Correct rejection is the type of reaction where player gives no response when the target mole is absent.";

const OverviewTextBoxRight = styled.div`
  width: 100%;
`;

const StyledSummaryCard = styled.div`
  background-color: ${COLORS.GREY_LIGHT};
  border-radius: 15px;
  height: auto;
  padding: 15px 30px;
  flex-direction: column;
  hr.solid {
    width: 100%;
    height: 5px;
    background-color: white;
  }
  img {
    height: 80%;
    width: 80%;
  }

  button {
    align-items: center;
    justify-content: center;
  }
`;

const GameIntroRow = ({ title, value }) => (
  <div>
    <OverviewTextBoxRight>
      <Typography
        sx={{
          fontWeight: 600,
          fontSize: 26,
          paddingLeft: 3,
          marginTop: 2,
          marginBottom: 2,
        }}
      >
        {title}
      </Typography>
      <Stack>
        <Stack direction="row">
          <Typography
            sx={{
              fontWeight: 400,
              fontSize: 22,
              paddingLeft: 3,
              lineHeight: 1.5,
            }}
          >
            {value}
          </Typography>
        </Stack>
      </Stack>
    </OverviewTextBoxRight>
  </div>
);

const SummaryCard = ({ title, value }) => (
  <StyledSummaryCard>
    <Typography sx={{ fontWeight: 700, fontSize: 20 }}>{title}</Typography>

    <GameIntroRow title="Cognitive Score" value={demoIntro} />

    <Spacer y={10} x={10} />
    <hr class="solid" />
    <GameIntroRow title="Reaction Time" value={rtIntro} />

    <Spacer y={10} x={10} />
    <hr class="solid" />
    <GameIntroRow title="Accuracy" value={accIntro} />

    <Spacer y={10} x={10} />
    <hr class="solid" />
    <GameIntroRow title="False Alarm" value={faIntro} />

    <Spacer y={10} x={10} />
    <hr class="solid" />
    <GameIntroRow title="Correct Hit" value={chIntro} />
    {/*
      <Spacer y={10} x={10} />
      <hr class="solid"/>
      <GameIntroRow title="Bad Hit" value={demoIntro} />
       */}
    <Spacer y={10} x={10} />
    <hr class="solid" />
    <GameIntroRow title="Correct Rejection" value={crIntro} />

    <Spacer y={10} x={10} />
  </StyledSummaryCard>
);

export const ReportExplanation = () => {
  return (
    <div>
      <ReportHeader
        title="BrainTagger Monthly Report"
        subtitle="User Manual"
        date="September 2022"
      />

      <ReportBanner text="BrainTagger Measurements" />

      <Spacer y={20} />

      <SummaryCard imgSrc={Images.data1} title="" />
    </div>
  );
};
