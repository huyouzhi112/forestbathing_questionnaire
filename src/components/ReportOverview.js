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
import Stack from "@mui/material/Stack";
import {
  ReportHeader,
  ReportBanner,
  ReportIntro,
  SectionIntro,
  CollapseTitle,
  NonPremiumNotice,
  SharePannel,
} from "./ReportHeader";
import Collapsible from "react-collapsible";
import { ResultsChart } from "./ResultsChart";
import { ReportInfoDialog } from "./ReportInfoDialog.js";

import tipsImg from "../../public/asset/report/tips.png";

const tagmeImgMapping = new Map([
  ["TagMe Quick", tagmeQuickImg],
  ["TagMe Only", tagmeOnlyImg],
  ["TagMe Where", tagmeWhereImg],
  ["TagMe Again", tagmeAgainImg],
]);

const tagmeQuickIntro =
  "Cognitive speed can be defined as how quickly one is able to complete a mental task. It has implications in everyday life ranging from learning to decision making. Studies have shown cognitive speed deficits to be linked with certain learning disorders and depression. Cognitive speed can be improved in the brain by reinforcing neural pathways. A shorter response time in TagMe Quick means faster connections to be able to think, learn, and use our mind more swiftly.";
const tagmeOnlyIntro =
  "Response inhibition is the ability to make and act on rational, thought-out decisions rather than impulse. Affected areas include attention, thoughts, emotions, and behavior. This is especially significant in social interaction (eg. controlling what you are about to do/say) and on the ability to focus on pursuing and completing short-term and long-term goals. TagMe Only exercises the response inhibition neural pathways in the brain, potentially strengthening this cognitive function.";
const tagmeWhereIntro =
  "Spatial attention is the awareness of  physical environment and how our body is oriented in relation to the world around us.  Spatial attention deficits can contribute to certain aspects of developmental disorders such as autism and cerebral palsy. By exercising spatial awareness with TagMe Where, you are potentially strengthening the areas of your brain which are responsible associated with it.";
const tagmeAgainIntro =
  "Working memory is the ability to hold and manipulate information temporarily for the purposes of completing a task.  Working memory deficits may be a contributing factor in some learning disorders and in mental health issues that involve decision-making impairment. By taking advantage of the neuroplasticity of your brain, achieving a higher score and faster response time in TagMe Again represents an improvement in working memory.";

const MoreInfoText = styled.div`
  padding: 20px 20px;
  font-family: "Open Sans";
  font-style: normal;
  font-weight: 600;
  font-size: 26px;
  line-height: 38px;
  cursor: pointer;
  border-radius: 40px;
  &:hover {
    background-color: rgba(97, 204, 202, 0.25);
  }
`;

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
  background: #fdfbf2;
  border-radius: 30px;
`;

const StyledSummaryCard = styled.div`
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
    background-color: #fdfbf2;
    font-weight: 700;
    color: ${COLORS.REPORT_TEXT_HIGHLIGHT};
  }
`;

const SummaryInfoText = styled.div`
   {
    font-family: "Open Sans";
    font-style: normal;
    font-weight: 400;
    font-size: 24px;
    line-height: 42px;

    align-items: center;
    text-align: center;

    color: #000000;
  }
`;

const StyledSummaryInfo = styled.div`
   {
    padding: 30px 0 30px 0;
    background: #fdfbf2;
    border-radius: 30px;
    align-items: center;
    text-align: center;

    best {
      font-weight: 600;
    }
    worst {
      font-weight: 600;
      color: #297f7e;
    }
    monitor {
      font-weight: 600;
      color: #6e1895;
    }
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
        fontSize: 26,
        padding: "8px",
        color: "#297F7E",
        fontFamily: "Open Sans",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      Your {type} Score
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
      <Spacer y={20} />
      <center>
        <img
          style={{
            width: "75%",
            height: "auto",
            textAlign: "center",
            display: "block",
            borderRadius: "30px",
          }}
          src={tipsImg}
        />
      </center>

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

const InfoButton = ({ title, subtitle, text, icon }) => {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const handleOpen = () => setDialogOpen(true);
  const handleClose = () => setDialogOpen(false);

  return (
    <div>
      <MoreInfoText color="#297F7E" onClick={handleOpen}>
        {" "}
        &#9432;{" "}
      </MoreInfoText>
      <ReportInfoDialog
        open={dialogOpen}
        handleClose={handleClose}
        title={title}
        subtitle={subtitle}
        text={text}
        icon={icon}
      />
    </div>
  );
};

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

const PerformanceCard = ({ cognitiveStats, isPremium }) => {
  if (!isPremium) {
    return (
      <StyledSummaryCard>
        <Stack direction="row">
          <Collapsible
            trigger={CollapseTitle({
              title: " Cognitive Speed",
              percentage: cognitiveStats.curr
                ? cognitiveStats.curr.participant_score_TagMeQuick
                : 0,
            })}
          >
            <NonPremiumNotice />
          </Collapsible>
          <InfoButton
            title="Cognitive Speed"
            subtitle="TagMe Quick"
            text={tagmeQuickIntro}
            icon={tagmeQuickImg}
          />
        </Stack>
        <Stack direction="row">
          <Collapsible
            trigger={CollapseTitle({
              title: " Response Inhibition",
              percentage: cognitiveStats.curr
                ? cognitiveStats.curr.participant_score_TagMeOnly
                : 0,
            })}
          >
            <NonPremiumNotice />
          </Collapsible>
          <InfoButton
            title="Response Inhibition"
            subtitle="TagMe Only"
            text={tagmeOnlyIntro}
            icon={tagmeOnlyImg}
          />
        </Stack>
        <Stack direction="row">
          <Collapsible
            trigger={CollapseTitle({
              title: " Spatial Attention",
              percentage: cognitiveStats.curr
                ? cognitiveStats.curr.participant_score_TagMeWhere
                : 0,
            })}
          >
            <NonPremiumNotice />
          </Collapsible>
          <InfoButton
            title="Spatial Attention"
            subtitle="TagMe Where"
            text={tagmeWhereIntro}
            icon={tagmeWhereImg}
          />
        </Stack>
        <Stack direction="row">
          <Collapsible
            trigger={CollapseTitle({
              title: " Working Memory",
              percentage: cognitiveStats.curr
                ? cognitiveStats.curr.participant_score_TagMeAgain
                : 0,
            })}
          >
            <NonPremiumNotice />
          </Collapsible>
          <InfoButton
            title="Working Memory"
            subtitle="TagMe Again"
            text={tagmeAgainIntro}
            icon={tagmeAgainImg}
          />
        </Stack>
      </StyledSummaryCard>
    );
  }
  return (
    <StyledSummaryCard>
      <Stack direction="row">
        <Collapsible
          trigger={CollapseTitle({
            title: " Cognitive Speed",
            percentage: cognitiveStats.curr
              ? cognitiveStats.curr.participant_score_TagMeQuick
              : 0,
          })}
        >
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
        </Collapsible>
        <InfoButton
          title="Cognitive Speed"
          subtitle="TagMe Quick"
          text={tagmeQuickIntro}
          icon={tagmeQuickImg}
        />
      </Stack>
      <Stack direction="row">
        <Collapsible
          trigger={CollapseTitle({
            title: " Response Inhibition",
            percentage: cognitiveStats.curr
              ? cognitiveStats.curr.participant_score_TagMeOnly
              : 0,
          })}
        >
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
        </Collapsible>
        <InfoButton
          title="Response Inhibition"
          subtitle="TagMe Only"
          text={tagmeOnlyIntro}
          icon={tagmeOnlyImg}
        />
      </Stack>
      <Stack direction="row">
        <Collapsible
          trigger={CollapseTitle({
            title: " Spatial Attention",
            percentage: cognitiveStats.curr
              ? cognitiveStats.curr.participant_score_TagMeWhere
              : 0,
          })}
        >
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
        </Collapsible>
        <InfoButton
          title="Spatial Attention"
          subtitle="TagMe Where"
          text={tagmeWhereIntro}
          icon={tagmeWhereImg}
        />
      </Stack>
      <Stack direction="row">
        <Collapsible
          trigger={CollapseTitle({
            title: " Working Memory",
            percentage: cognitiveStats.curr
              ? cognitiveStats.curr.participant_score_TagMeAgain
              : 0,
          })}
        >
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
        </Collapsible>
        <InfoButton
          title="Working Memory"
          subtitle="TagMe Again"
          text={tagmeAgainIntro}
          icon={tagmeAgainImg}
        />
      </Stack>
    </StyledSummaryCard>
  );
};

const SummaryInfo = ({ cognitiveStats }) => (
  <div>
    <StyledSummaryInfo>
      <Stack direction="column">
        <SummaryInfoText>
          {" "}
          Best Area: <best>{cognitiveStats.best_function}</best>{" "}
        </SummaryInfoText>
        <SummaryInfoText>
          {" "}
          Area of Improvement: <worst>
            {cognitiveStats.best_function}
          </worst>{" "}
        </SummaryInfoText>
        <SummaryInfoText>
          {" "}
          Area to Monitor: <monitor>
            {cognitiveStats.worst_function}
          </monitor>{" "}
        </SummaryInfoText>
      </Stack>
    </StyledSummaryInfo>
  </div>
);

function getLeaderboardData(leaderboard, isPremium) {
  if (!isPremium) {
    leaderboard = leaderboard.slice(0, 4);
  }
  let leaderboardComponent = (
    <div>
      {Array.from(leaderboard, (v, i) => (
        <div
          className={styles.leaderboard}
          style={
            leaderboard[i].participantNumber === "You"
              ? { backgroundColor: "rgba(107,	212,	219, 0.5)", height: "35px" }
              : { backgroundColor: "#FAFAFA", height: "20px" }
          }
        >
          <div style={{ display: "flex" }}>
            <b style={{ float: "left" }}>{i + 1}</b>
            <p style={{ margin: "auto" }}>{leaderboard[i].displayName}</p>
            <b style={{ float: "right" }}>{leaderboard[i].finalScore} </b>
          </div>
        </div>
      ))}
    </div>
  );
  return leaderboardComponent;
}

const Leaderboard = (data, isPremium) => {
  if (!isPremium) {
    return (
      <div>
        <div className={styles.stats_center}>
          {getLeaderboardData(data, isPremium)}
        </div>
        <NonPremiumNotice />
      </div>
    );
  }
  return (
    <div>
      <div className={styles.stats_center}>
        {getLeaderboardData(data, isPremium)}
      </div>
    </div>
  );
};

export const ReportOverview = ({ cognitiveStats, scoreData, userData }) => {
  userData.isPremium = true;
  const brainTaggerItemURL = "https://healthyagemart.com/products/braintagger";
  var shareMessage;
  if (!cognitiveStats || !cognitiveStats.num_games) {
    shareMessage =
      "I am playing BrainTagger! Join me to keep healthy in body and mind.";
  } else if (cognitiveStats.num_games > 0) {
    shareMessage =
      "I have played " +
      cognitiveStats.num_games +
      " games on BrainTagger! Join me to keep healthy in body and mind.";
  } else {
    shareMessage =
      "I am playing BrainTagger! Join me to keep healthy in body and mind.";
  }
  return (
    <div>
      <SharePannel url={brainTaggerItemURL} message={shareMessage} />

      <ReportIntro title="Your Cognitive Functions" />

      <Spacer y={70} />

      <SectionIntro title="Summary of the Last 3 months" />

      <SummaryInfo cognitiveStats={cognitiveStats} />

      <Spacer y={70} />

      <ReportIntro
        subtitle="Calculate Performance"
        content="Your performance is measured against all other players in this selected age group. For example, if you selected the age group of 60-65 and your Cognitive Speed is 51%, it means that your Cognitive Speed is better than 51% of people aged 60-65."
      />

      <Spacer y={100} />

      <SectionIntro title="Monthly Performance" content="November 2022" />

      <PerformanceCard
        cognitiveStats={cognitiveStats}
        isPremium={userData.isPremium}
      />

      <Spacer y={30} />

      <SectionIntro title="Over Time" />

      <ResultsChart isPremium={userData.isPremium} />

      <Spacer y={100} />

      <SectionIntro title="Leaderboard" />

      {Leaderboard(
        scoreData.scoreData !== undefined ? scoreData.scoreData : [],
        userData.isPremium
      )}
    </div>
  );
};
