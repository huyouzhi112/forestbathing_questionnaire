import React from "react";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import { styled } from "@mui/system";
import Button from "@mui/material/Button";
import { COLORS, Images, HStack, VStack, Topbar, Spacer, BREAK } from "../core";
import homePlayBackground from "../../public/asset/home_play_background.png";
import { Link } from "react-router-dom";
import useMediaQuery from "@mui/material/useMediaQuery";
import { createTheme } from "@mui/system";
import mole1image from "../../public/asset/mole1.png";
import Stack from "@mui/material/Stack";
import mole3image from "../../public/asset/mole3.png";
import mole2image from "../../public/asset/mole2.png";
import purpleMole from "../../public/asset/purpleMole.png";
import gardenTab from "../../public/asset/gardeningTab.png";
import emotionTab from "../../public/asset/emotionTab.png";
import flower from "../../public/asset/flower.png";
import emotionContent from "../../public/asset/emotionContent.png";
import joker from "../../public/asset/joker.png";
import axios from "axios";
const API_PREFIX =
  process.env.REACT_APP_BACKEND_URL + "/api/braintaggerDashboard/";
const token = localStorage.getItem("token");
const PlayButton = styled(Button)({
  padding: "4px 24px",
  right: 43,
  borderRadius: 30,
  color: "black",
  backgroundColor: "#96CDB4",
  bottom: 60,
  "&:hover": {
    backgroundColor: "rgb(255, 255, 255, 0.75)",
  },
  "> span > svg": {
    fontSize: "52px!important",
  },
});

const PlayBackground = styled("div")({
  width: "100%",
  height: "100%",
  maxHeight: 300,
  borderRadius: 20,
  background: `url(${homePlayBackground}) no-repeat center top`,
  backgroundSize: "cover",
  color: COLORS.WHITE,
  backgroundClip: "border-box",
});

const Mole1Img = styled("img")(({ theme, height, width, props }) => ({
  height: height,
  width: width,
  position: "relative",
  objectFit: "contain",

  [theme.breakpoints.down("md")]: {
    height: 150,
    width: 130,
  },

  [theme.breakpoints.down("sm")]: {
    display: "none",
  },
}));

const TabImg = styled("img")(({ theme }) => ({
  // position: "absolute",
  // right: 80,
  // top: 81,
  // paddingRight: 30,
  height: 40,
  width: 40,
  // marginTop: 10,

  // maxWidth: 400,
  // width: "100%",
  objectFit: "contain",
  [theme.breakpoints.down("sm")]: {
    display: "none",
  },
}));
const ContentImg = styled("img")(({ theme, height, width, left }) => ({
  // position: "absolute",
  // right: 80,
  // top: 81,
  // paddingRight: 30,
  marginLeft: left,
  height: height,
  width: width,
  objectFit: "contain",
  // marginBottom: bottom,

  // marginTop: 10,

  // maxWidth: 400,
  // width: "100%",
  [theme.breakpoints.down("sm")]: {
    height: 200,
    width: 200,
    objectFit: "contain",
  },
}));

export const PremiumHome = ({ user_type }) => {
  const purple = "#B8A2D2";
  const [buttoncColor1, setButtoncColor1] = React.useState([
    "#FBF5DD",
    purple,
    purple,
    purple,
  ]);
  const [currentMode, setCurrentMode] = React.useState("moles");

  const ContentComponent = ({ currentMode }) => {
    let img;
    let link;
    let text;
    let height = 250;
    let width = 260;
    let left = 0;
    if (currentMode === "moles") {
      height = 250;
      width = 220;
      left = 20;
      img = mole1image;
      text = "Regular Mole Version: Whack moles with different game rules!";
      link =
        "http://healthyage-premium.braintagger.com/#/whack-a-mole/main-menu";
    } else if (currentMode === "gardening") {
      height = 250;
      width = 250;
      img = flower;
      text = "Gardening version: Tending gardens and removing weeds!";
      link =
        "http://healthyage-premium.braintagger.com/#/gardener-mole/main-menu";
    } else if (currentMode === "emotions") {
      img = emotionContent;
      text =
        "Emotions version: Pay attention to the mole's emotion and whack moles with different rules.";
      link =
        "http://healthyage-premium.braintagger.com/#/emotional-mole/main-menu";
    } else if (currentMode === "cards") {
    }

    return (
      <Grid container direction="row" justifyContent="space-between">
        <Grid item maxHeight={250} xs={2}>
          <ContentImg src={img} height={height} width={width} left={left} />
        </Grid>
        <Grid item xs={6}>
          <Box
            height="100%"
            display="flex"
            justifyContent="center"
            alignItems="center"
            flexDirection="column"
          >
            <Typography
              textAlign={"center"}
              variant="h3"
              sx={{ fontFamily: "Open Sans" }}
              color="black"
            >
              {text}
            </Typography>
          </Box>
        </Grid>

        <a
          target="_blank"
          href={link}
          rel="noreferrer"
          style={{
            textDecoration: "none",
            bottom: mobile ? -40 : -220,
            right: mobile ? -280 : -10,
            position: "relative",
          }}
        >
          <PlayButton
            endIcon={<PlayCircleIcon />}
            onClick={() => {
              axios
                .post(
                  API_PREFIX + "user-data/updateBonusScores/game",
                  {},
                  {
                    headers: { Authorization: token },
                  }
                )
                .then((res) => {
                  // console.log(res);
                  // setTotalPoints(res.data.data.totalBonus);
                })
                .catch((err) => {
                  console.log(err);
                });
            }}
          >
            <Typography variant="h2" sx={{ fontWeight: 700 }}>
              Play
            </Typography>
          </PlayButton>
        </a>
      </Grid>
    );
  };

  const MoleButton = styled(Button)({
    display: "flex",
    //backgroundColor: "#FBF5DD",
    backgroundColor: buttoncColor1[0],
    justifyContent: "center",
    width: "100%",
    //   height: "70px",
    // boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.25)",
    borderRadius: "30px 30px 0px 0px",
  });
  const GardeningButton = styled(Button)({
    display: "flex",
    //backgroundColor: "#FBF5DD",
    backgroundColor: buttoncColor1[1],

    width: "100%",
    //   height: "70px",
    // boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.25)",
    borderRadius: "30px 30px 0px 0px",
  });
  const EmotionButton = styled(Button)({
    display: "flex",
    //backgroundColor: "#FBF5DD",
    backgroundColor: buttoncColor1[2],

    width: "100%",
    //   height: "70px",
    // boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.25)",
    borderRadius: "30px 30px 0px 0px",
  });
  const CardButton = styled(Button)({
    display: "flex",
    //backgroundColor: "#FBF5DD",
    backgroundColor: buttoncColor1[3],

    width: "100%",
    //   height: "70px",
    // boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.25)",
    borderRadius: "30px 30px 0px 0px",
  });

  const mobile = useMediaQuery(BREAK.mdDown);
  const [game_site, setGame_site] = React.useState("");
  // const game_site = "http://healthyage-basic.braintagger.com/#/";
  return (
    <Grid container direction="column" justifyContent="flex-start" spacing={0}>
      <Grid item xs={6}>
        <PlayBackground>
          <Stack
            direction="column"
            spacing={mobile ? 3 : 0}
            justifyContent="space-between"
          >
            <Stack direction="row" justifyContent="space-between" padding={3}>
              <Stack direction="column" spacing={5} padding={2}>
                <Typography
                  fontSize={mobile ? 15 : 25}
                  color="black"
                  sx={{ fontWeight: 600 }}
                >
                  BrainTagger Premium
                </Typography>
                <Typography
                  fontSize={mobile ? 25 : 50}
                  color="black"
                  sx={{ fontWeight: 700 }}
                >
                  Train your brain!
                </Typography>
              </Stack>
              <Stack direction="row" spacing={-9} marginRight={15}>
                <Mole1Img src={purpleMole} height={210} width={210} />
                <Mole1Img src={mole3image} height={200} width={100} />
              </Stack>
            </Stack>

            <Stack direction="row" spacing={0}>
              <MoleButton
                onClick={() => {
                  setButtoncColor1(["#FBF5DD", purple, purple, purple]);
                  setCurrentMode("moles");
                }}
              >
                <TabImg src={mole2image} />
                <Typography variant="h3" sx={{ fontWeight: 700 }} color="black">
                  Moles
                </Typography>
              </MoleButton>
              <GardeningButton
                onClick={() => {
                  setButtoncColor1([purple, "#FBF5DD", purple, purple]);
                  setCurrentMode("gardening");
                }}
              >
                <TabImg src={gardenTab} />
                <Typography variant="h3" sx={{ fontWeight: 700 }} color="black">
                  Gardening
                </Typography>
              </GardeningButton>
              <EmotionButton
                onClick={() => {
                  setButtoncColor1([purple, purple, "#FBF5DD", purple]);
                  setCurrentMode("emotions");
                }}
              >
                <TabImg src={emotionTab} />

                <Typography variant="h3" sx={{ fontWeight: 700 }} color="black">
                  Emotions
                </Typography>
              </EmotionButton>
              <CardButton
                onClick={() => {
                  setButtoncColor1([purple, purple, purple, "#FBF5DD"]);
                  setCurrentMode("cards");
                }}
              >
                <TabImg src={joker} />

                <Typography variant="h3" sx={{ fontWeight: 700 }} color="black">
                  Cards
                </Typography>
              </CardButton>
            </Stack>
          </Stack>
        </PlayBackground>
      </Grid>
      <Grid
        item
        xs={5}
        // container
        backgroundColor="#FBF5DD"
        // justifyContent="spce-between"
        maxHeight={250}
        // alignItems="center"
      >
        <ContentComponent currentMode={currentMode} />
      </Grid>
    </Grid>
  );
};
