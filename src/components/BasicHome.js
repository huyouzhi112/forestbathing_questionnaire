import React from "react";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import { styled } from "@mui/system";
import Button from "@mui/material/Button";
import { COLORS, Images, HStack, VStack, Topbar, Spacer, BREAK } from "../core";
import homePlayBackground from "../../public/asset/home_play_background.png";
import { Link } from "react-router-dom";
import useMediaQuery from "@mui/material/useMediaQuery";

const PlayButton = styled(Button)({
  padding: "4px 24px",
  borderRadius: 30,
  color: COLORS.GREEN,
  backgroundColor: COLORS.WHITE,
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

const StyledLink = styled(Link)({
  textDecoration: "none",
});

const MoleImg = styled("img")(({ theme }) => ({
  position: "relative",
  bottom: -40,
  paddingRight: 12,
  maxWidth: 400,
  width: "100%",
  objectFit: "contain",

  [theme.breakpoints.down("md")]: {
    height: 220,
    width: "auto",
  },

  [theme.breakpoints.down("sm")]: {
    display: "none",
  },
}));

export const BasicHome = ({ user_type }) => {
  const mobile = useMediaQuery(BREAK.mdDown);
  const game_site = "http://healthyage-basic.braintagger.com/#/";
  return (
    <PlayBackground>
      <HStack gap={16} width="100%" height="100%" justification="space-between">
        <VStack
          padding={mobile ? 24 : 48}
          justification="space-between"
          width={mobile ? "100%" : "50%"}
        >
          <VStack gap={32}>
            <Typography variant="h3" sx={{ fontWeight: 600 }}>
              BrainTagger
            </Typography>
            <Typography variant="h2" sx={{ fontWeight: 700 }}>
              Train your brain!
            </Typography>
          </VStack>
          <Spacer y={32} />
          {/* Add link to games here */}
          {user_type === "hamUser" ? (
            <a
              target="_blank"
              href={game_site}
              rel="noreferrer"
              style={{ textDecoration: "none" }}
            >
              <PlayButton endIcon={<PlayCircleIcon />}>
                <Typography variant="h2" sx={{ fontWeight: 700 }}>
                  Play
                </Typography>
              </PlayButton>
            </a>
          ) : (
            <a>
              <PlayButton endIcon={<PlayCircleIcon />}>
                <Typography variant="h2" sx={{ fontWeight: 700 }}>
                  Play
                </Typography>
              </PlayButton>
            </a>
          )}
        </VStack>
        <MoleImg src={Images.moleHome} alt="moles" />
      </HStack>
    </PlayBackground>
  );
};
