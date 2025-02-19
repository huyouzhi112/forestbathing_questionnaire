import React from "react";
import { useNavigate } from "react-router-dom-v5-compat";
import { styled } from "@mui/system";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import USERS_LIST from "../backend/mockData/usersList";

const StyledCell = styled(Grid)({
  padding: "0 !important",
});

const StyledBox = styled(Box)({
  color: "#525F7F",
  fontSize: "14px",
  fontWeight: 400,
  textAlign: "center",
});

const UsageReportRow = ({ report }) => {
  const navigate = useNavigate();

  const {
    unit_id: unitId,
    user_id: userId,
    videoTitle,
    startTime: startTimeNoDate,
    pedals,
    timePedalling,
    duration,
    pedalsPerMinute,
    totalDistanceInKm,
    videoPlaythroughPercentage,
  } = report;
  const startTime = new Date(startTimeNoDate);

  const maskUserId = (userId, firstToShow, lastToShow) => {
    if (typeof userId === "string") {
      return (
        userId.slice(0, firstToShow) +
        "*".repeat(userId.length - firstToShow - lastToShow) +
        userId.slice(-1 * lastToShow)
      );
    } else {
      return "Invalid UserID!";
    }
  };

  const onClickUserId = () => {
    const user = USERS_LIST.find((user) => user.userId === userId);
    if (user) {
      navigate(`/users/${user.rfid}`);
    } else {
      alert("No RFID found for user!");
      return null;
    }
  };

  const onClickUnitId = () => {
    navigate(`/units/${unitId}`);
  };

  return (
    <Grid
      className="row-grid-container"
      container
      columns={15}
      sx={{
        minHeight: "50px",
        height: "auto",
        borderTop: "1px solid #E9ECEF",
        margin: "1px 0 0 0 !important",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
      }}
    >
      <StyledCell item xs={1}>
        <StyledBox>
          <Box
            sx={{
              display: "inline-block",
              color: "#237171",
              fontWeight: 700,
              textDecoration: "underline",
              textDecorationThickness: "0px",
              textUnderlineOffset: "1px",
              wordBreak: "break-all",
              paddingLeft: "3px",

              "&:hover": {
                textDecoration: "none",
                cursor: "pointer",
              },
            }}
            onClick={() => {
              onClickUnitId();
            }}
          >
            {unitId}
          </Box>
        </StyledBox>
      </StyledCell>

      <StyledCell item xs={1}>
        <StyledBox>
          <Box
            sx={{
              display: "inline-block",
              color: "#237171",
              textDecoration: "underline",
              textDecorationThickness: "0px",
              textUnderlineOffset: "1px",

              "&:hover": {
                textDecoration: "none",
                cursor: "pointer",
              },
            }}
            onClick={() => {
              onClickUserId();
            }}
          >
            <span
              style={{
                fontWeight: 400,
              }}
            >
              {maskUserId(userId, 1, 3).slice(0, -3)}
            </span>
            <span
              style={{
                fontWeight: 700,
              }}
            >
              {maskUserId(userId, 1, 3).slice(-3)}
            </span>
          </Box>
        </StyledBox>
      </StyledCell>

      <StyledCell item xs={1}>
        <StyledBox>{videoTitle}</StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox>
          {startTime.toLocaleString("en-US", {
            year: "numeric",
            month: "numeric",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
          })}
        </StyledBox>
      </StyledCell>

      <StyledCell item xs={1}>
        <StyledBox>{pedals}</StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox>{timePedalling}</StyledBox>
      </StyledCell>

      <StyledCell item xs={1}>
        <StyledBox>{duration}</StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox>{pedalsPerMinute}</StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox>{totalDistanceInKm}</StyledBox>
      </StyledCell>

      <StyledCell item xs={2}>
        <StyledBox>{videoPlaythroughPercentage}</StyledBox>
      </StyledCell>
    </Grid>
  );
};

export default UsageReportRow;
