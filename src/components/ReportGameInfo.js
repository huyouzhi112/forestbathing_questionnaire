import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { COLORS, Images, HStack, Spacer, Topbar, BREAK } from "../core";

import Typography from "@mui/material/Typography";

import tagmeQuickImg from "../../public/asset/report/quick.png";
import tagmeOnlyImg from "../../public/asset/report/only.png";
import tagmeWhereImg from "../../public/asset/report/where.png";
import tagmeAgainImg from "../../public/asset/report/again.png";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import { ReportHeader, ReportBanner } from "./ReportHeader";

const tagmeQuickIntro =
  "Cognitive speed can be defined as how quickly one is able to complete a mental task. It has implications in everyday life ranging from learning to decision making. Studies have shown cognitive speed deficits to be linked with certain learning disorders and depression. Cognitive speed can be improved in the brain by reinforcing neural pathways. A shorter response time in TagMe Quick means faster connections to be able to think, learn, and use our mind more swiftly.";
const tagmeOnlyIntro =
  "Response inhibition is the ability to make and act on rational, thought-out decisions rather than impulse. Affected areas include attention, thoughts, emotions, and behavior. This is especially significant in social interaction (eg. controlling what you are about to do/say) and on the ability to focus on pursuing and completing short-term and long-term goals. TagMe Only exercises the response inhibition neural pathways in the brain, potentially strengthening this cognitive function.";
const tagmeWhereIntro =
  "Spatial attention is the awareness of  physical environment and how our body is oriented in relation to the world around us.  Spatial attention deficits can contribute to certain aspects of developmental disorders such as autism and cerebral palsy. By exercising spatial awareness with TagMe Where, you are potentially strengthening the areas of your brain which are responsible associated with it.";
const tagmeAgainIntro =
  "Working memory is the ability to hold and manipulate information temporarily for the purposes of completing a task.  Working memory deficits may be a contributing factor in some learning disorders and in mental health issues that involve decision-making impairment. By taking advantage of the neuroplasticity of your brain, achieving a higher score and faster response time in TagMe Again represents an improvement in working memory.";

const OverviewTextBoxLeft = styled.div`
  width: 25%;
  float: left;
  margin-left: 1.5em;
`;

const OverviewTextBoxRight = styled.div`
  width: 70%;
  float: right;
  margin-left: 1.5em;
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

const GameIntroRow = ({ imgSrc, title, value }) => (
  <div>
    <OverviewTextBoxLeft>
      <Stack>
        <Stack direction="row">
          <img src={imgSrc} />
        </Stack>
      </Stack>
    </OverviewTextBoxLeft>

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

const SummaryCard = ({ imgSrc, title, value }) => (
  <StyledSummaryCard>
    <Typography sx={{ fontWeight: 700, fontSize: 20 }}>{title}</Typography>

    <GameIntroRow
      title="TagMe Quick - Cognitive Speed"
      imgSrc={tagmeQuickImg}
      value={tagmeQuickIntro}
    ></GameIntroRow>
    <Spacer y={10} x={10} />
    <hr class="solid" />
    <GameIntroRow
      title="TagMe Only - Response Inhibition"
      imgSrc={tagmeOnlyImg}
      value={tagmeOnlyIntro}
    ></GameIntroRow>
    <Spacer y={10} x={10} />
    <hr class="solid" />
    <GameIntroRow
      title="TagMe Where - Spatial Attention"
      imgSrc={tagmeWhereImg}
      value={tagmeWhereIntro}
    ></GameIntroRow>
    <Spacer y={10} x={10} />
    <hr class="solid" />
    <GameIntroRow
      title="TagMe Again - Working Memory"
      imgSrc={tagmeAgainImg}
      value={tagmeAgainIntro}
    ></GameIntroRow>
    <Spacer y={50} x={10} />
  </StyledSummaryCard>
);

const Summary = styled.div`
  max-width: 1153px;
  height: 200px;
  left: 65px;
  top: 345px;
  padding: 50px 75px;
  border-radius: 30px;
  background-size: cover;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 25px auto;
`;

export const ReportGameInfo = () => {
  return (
    <div>
      <ReportHeader
        title="BrainTagger Monthly Report"
        subtitle="User Manual"
        date="September 2022"
      />

      <ReportBanner text="BrainTagger Games" />

      <Spacer y={20} />

      <SummaryCard imgSrc={Images.data1} title="" />
    </div>
  );
};
