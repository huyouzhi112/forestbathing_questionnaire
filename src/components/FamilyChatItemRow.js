import React from "react";
import { styled } from "@mui/system";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import { Link } from "react-router-dom";
import VideoIcon from "../../public/asset/icons/video.svg";

const StyledCell = styled(Grid)({
  padding: "0 !important",
});

const StyledBox = styled(Box)({
  color: "#525F7F",
  fontSize: "14px",
  fontWeight: 400,
  textAlign: "center",
});

const StyledLink = styled(Link)({
  display: "inline-block",
  color: "#237171",
  fontWeight: 700,
  textDecoration: "underline",
  textDecorationThickness: "0px",
  textUnderlineOffset: "1px",

  "&:hover": {
    textDecoration: "none",
    cursor: "pointer",
  },
});

const FamilyChatItemRow = ({ familyChatItem }) => {
  const { name, rfid, onlineStatus } = familyChatItem;

  return (
    <Grid
      className="row-grid-container"
      container
      columns={6}
      sx={{
        height: "50px",
        borderTop: "1px solid #E9ECEF",
        margin: "1px 0 0 0 !important",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
      }}
    >
      <StyledCell item xs={1}>
        <StyledBox>{name}</StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox>
          <span>{rfid.slice(0, -3)}</span>
          <span
            style={{
              fontWeight: 700,
            }}
          >
            {rfid.slice(-3)}
          </span>
        </StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox
          sx={{
            color: onlineStatus ? "#1B7719" : "#757575",
            fontWeight: "bold"
          }}
        >
          {onlineStatus ? "Online" : "Offline"}
        </StyledBox>
      </StyledCell>
      {onlineStatus ? <StyledCell item xs={1}>
        <StyledBox>
          <StyledLink to={`/video-conferencing-call/ecd3afb5-c68f-4858-a7bb-200f12292738/chat/centitestunit/videoCall`}><VideoIcon /></StyledLink>
        </StyledBox>
      </StyledCell> : <StyledCell item xs={1}></StyledCell>}

    </Grid>
  );
};

export default FamilyChatItemRow;
