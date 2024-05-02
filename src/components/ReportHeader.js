import React, { useEffect, useState } from "react";
import styled from "styled-components";

import { COLORS, Images, HStack, Spacer, Topbar, BREAK } from "../core";
import Box from "@mui/material/Box";
import centivizerLogo from "../../public/asset/report/centivizer_logo.png";
import styles from "data.module.css";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";

import {
  FacebookIcon,
  FacebookShareButton,
  PinterestIcon,
  PinterestShareButton,
  TwitterIcon,
  TwitterShareButton,
  WhatsappIcon,
  WhatsappShareButton,
} from "react-share";

const HeadLineImg = styled.div`
  float: right;
  margin: 0 0 0 15px;
`;

const StyledNotice = styled.div`
  height: auto;
  width: auto;
  align-items: center;
  text-align: center;
  margin: 0 auto;
  background: linear-gradient(
    rgba(150, 150, 150, 0),
    80%,
    rgba(220, 220, 220, 0.4)
  );
`;

const StyledSharePannel = styled.div`
  margin: 0 auto;
  height: auto;
  width: 10%;
  align-items: center;
  text-align: center;
`;
const TitleText = styled.div`
  margin: 100px 0px 0px 0px;
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 700;
  font-size: 48px;
  line-height: 48px;
  align-items: center;
  text-align: center;
  color: #000000;
`;

const ContentText = styled.div`
  margin: 50px 100px 0px 100px;
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 400;
  font-size: 24px;
  line-height: 40px;
  align-items: center;
  text-align: center;
  color: #000000;
  hl {
    color: #297f7e;
  }
`;

const SectionTitleText = styled.div`
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 700;
  font-size: 38px;
  line-height: 60px;

  align-items: center;
  text-align: center;

  hl {
    color: #297f7e;
    background-color: white;
  }
`;

const SectionContentText = styled.div`
  margin: 50px 0px 0px 0px;
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 700;
  font-size: 28px;
  line-height: 38px;
  text-align: center;
`;

const CollapseText = styled.div`
  width: 30%;
  padding: 0px 20px 0px 0px;
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 600;
  font-size: 26px;
  line-height: 38px;
  text-align: right;
  float: left;
  cursor: pointer;
  border-radius: 40px;
  &:hover {
    background-color: rgba(97, 204, 202, 0.25);
  }
`;

const BarText = styled.div`
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 600;
  font-size: 24px;
  line-height: 33px;
  align-items: center;
  text-align: right;
  color: #000000;
`;

const WarningText = styled.div`
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 600;
  font-size: 24px;
  line-height: 33px;
  display: flex;
  align-items: center;
  color: #757575;
`;

const CollapseBar = styled.div`
  width: ${({ percentage }) => percentage};
  height: 40px;
  background: linear-gradient(
    270deg,
    #4fb8b8 0%,
    #61ccca 0.01%,
    rgba(97, 204, 202, 0.45) 100%
  );
  box-shadow: 4px 0px 4px rgba(0, 0, 0, 0.5);
  border-radius: 40px;
  display: block;
  cursor: pointer;
  &:hover {
    background-color: lightblue;
  }
`;

export const ReportHeader = ({ title, subtitle, date }) => {
  return (
    <div>
      <h1>{title}</h1>
      <HeadLineImg>
        <img src={centivizerLogo} width={"180px"} />
      </HeadLineImg>
      <h1>{subtitle}</h1>
      <h2>By: Centivizer Team | {date}</h2>
    </div>
  );
};

export const ReportBanner = ({ text }) => {
  return (
    <Box
      sx={{
        backgroundColor: COLORS.REPORT_DIVIDER,
        borderRadius: "10px",
        height: "60px",
        paddingLeft: "15px",
        display: "flex",
        alignItems: "center",
      }}
    >
      <div>
        <h1>{text}</h1>
      </div>
    </Box>
  );
};

export const ReportIntro = ({ title, subtitle, content }) => {
  return (
    <div>
      <TitleText>{title}</TitleText>
      <SectionTitleText>{subtitle}</SectionTitleText>
      <ContentText>{content}</ContentText>
    </div>
  );
};

export const SectionIntro = ({ title, content }) => {
  return (
    <div>
      <SectionTitleText>{title}</SectionTitleText>
      <SectionContentText>{content}</SectionContentText>
    </div>
  );
};

const ScoreBar = ({ percentage }) => {
  const percentageReduced = percentage / 2;
  if (isNaN(percentage) || percentage === 0) {
    return <WarningText> (not enough data) </WarningText>;
  }
  return (
    <CollapseBar percentage={percentageReduced + "%"}>
      <BarText>{percentage + "%"}</BarText>
    </CollapseBar>
  );
};

export const CollapseTitle = ({ title, percentage }) => {
  return (
    <div>
      <Stack direction="row" padding="20px 20px" width="100%">
        <CollapseText>&#8250; &nbsp;{title}</CollapseText>
        <ScoreBar percentage={percentage} />
      </Stack>
    </div>
  );
};

export const NonPremiumNotice = () => {
  return (
    <StyledNotice>
      <Stack direction="column" padding="10px 20px" width="100%">
        <ContentText>
          {" "}
          Access your detailed data report by subscribing to{" "}
          <hl>BrainTagger Premium</hl> for $2.99/month{" "}
        </ContentText>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            padding: "20px 0 0 0",
          }}
        >
          <Button color="primaryNewDataPage" sx={{ padding: "8px 21px" }}>
            <Typography variant="checklistButton">Subscribe Now!</Typography>
          </Button>
        </Box>
      </Stack>
    </StyledNotice>
  );
};

export const SharePannel = ({ url, message }) => {
  const brainTaggerImgLink =
    "https://intro.braintagger.com/wp-content/uploads/2022/01/combined-moles-2048x1164.png";
  return (
    <StyledSharePannel>
      <Stack direction="row">
        <FacebookShareButton url={url} quote={message}>
          <FacebookIcon round size="30px" />
        </FacebookShareButton>
        <TwitterShareButton url={url} title={message}>
          <TwitterIcon round size="30px" />
        </TwitterShareButton>
        <PinterestShareButton
          media={brainTaggerImgLink}
          url={url}
          description={message}
        >
          <PinterestIcon round size="30px" />
        </PinterestShareButton>
        <WhatsappShareButton url={url} title={message}>
          <WhatsappIcon round size="30px" />
        </WhatsappShareButton>
      </Stack>
    </StyledSharePannel>
  );
};
